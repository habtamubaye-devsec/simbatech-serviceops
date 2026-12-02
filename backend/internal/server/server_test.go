package server

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

const testOrigin = "http://localhost:3000"

func testConfig() config.Config {
	return config.Config{
		AppEnv: config.EnvTest,
		Server: config.ServerConfig{MaxBodyBytes: 1 << 20},
		CORS:   config.CORSConfig{AllowedOrigins: []string{testOrigin}},
		Log:    config.LogConfig{Level: "info", Format: config.LogFormatJSON},
	}
}

// newTestHandler builds the full handler and returns the buffer that
// captures its log output.
func newTestHandler(modules ...Module) (http.Handler, *bytes.Buffer) {
	var buf bytes.Buffer
	cfg := testConfig()

	handler := New(Dependencies{
		Config:  cfg,
		Logger:  logger.New(cfg, &buf),
		Modules: modules,
	})

	return handler, &buf
}

func serve(h http.Handler, method, target string) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(method, target, nil))
	return rec
}

func decodeJSON(t *testing.T, rec *httptest.ResponseRecorder, dst any) {
	t.Helper()

	if err := json.Unmarshal(rec.Body.Bytes(), dst); err != nil {
		t.Fatalf("response body is not valid JSON: %v\n%s", err, rec.Body.String())
	}
}

type errorEnvelope struct {
	Error struct {
		Code      string `json:"code"`
		RequestID string `json:"request_id"`
	} `json:"error"`
}

// testModule lets a test register arbitrary routes as if it were a module.
type testModule struct {
	register func(api *Router)
}

func (m testModule) Name() string { return "test" }

func (m testModule) RegisterRoutes(api *Router) { m.register(api) }

func TestHealthz(t *testing.T) {
	handler, _ := newTestHandler()

	rec := serve(handler, http.MethodGet, "/healthz")

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Fatalf("Content-Type = %q, want application/json", got)
	}

	var body map[string]string
	decodeJSON(t, rec, &body)
	if body["status"] != "ok" {
		t.Fatalf("status body = %q, want ok", body["status"])
	}
}

func TestSwaggerUI(t *testing.T) {
	handler, _ := newTestHandler()
	server := httptest.NewServer(handler)
	defer server.Close()

	rec, err := http.Get(server.URL + "/swagger/")
	if err != nil {
		t.Fatalf("GET /swagger/: %v", err)
	}
	defer rec.Body.Close()

	if rec.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.StatusCode, http.StatusOK)
	}
	if got := rec.Header.Get("Content-Type"); got != "text/html; charset=utf-8" {
		t.Fatalf("Content-Type = %q, want text/html; charset=utf-8", got)
	}
	if got := rec.Header.Get("Content-Security-Policy"); !strings.Contains(got, "script-src 'self' 'unsafe-inline'") {
		t.Fatalf("Swagger CSP = %q, want inline scripts enabled for the embedded UI", got)
	}
	body, err := io.ReadAll(rec.Body)
	if err != nil {
		t.Fatalf("read Swagger UI response: %v", err)
	}
	if !strings.Contains(string(body), "SwaggerUIBundle") {
		t.Fatal("Swagger UI page is missing its UI bundle")
	}

	asset, err := http.Get(server.URL + "/swagger/swagger-ui-bundle.js")
	if err != nil {
		t.Fatalf("GET Swagger UI bundle: %v", err)
	}
	defer asset.Body.Close()
	if asset.StatusCode != http.StatusOK {
		t.Fatalf("Swagger UI bundle status = %d, want %d", asset.StatusCode, http.StatusOK)
	}
	if got := asset.Header.Get("Content-Security-Policy"); !strings.Contains(got, "script-src 'self'") {
		t.Fatalf("Swagger UI bundle CSP = %q, want same-origin scripts enabled", got)
	}
}

func TestOpenAPISpec(t *testing.T) {
	handler, _ := newTestHandler()

	rec := serve(handler, http.MethodGet, "/swagger/openapi.json")

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Fatalf("Content-Type = %q, want application/json", got)
	}

	var spec struct {
		OpenAPI string         `json:"openapi"`
		Paths   map[string]any `json:"paths"`
	}
	decodeJSON(t, rec, &spec)
	if spec.OpenAPI != "3.0.3" {
		t.Fatalf("OpenAPI version = %q, want 3.0.3", spec.OpenAPI)
	}
	if _, ok := spec.Paths["/health"]; !ok {
		t.Fatal("OpenAPI spec is missing /health")
	}
}

func TestHealthzRejectsOtherMethodsWithJSON405(t *testing.T) {
	handler, _ := newTestHandler()

	rec := serve(handler, http.MethodPost, "/healthz")

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusMethodNotAllowed)
	}
	if !strings.Contains(rec.Header().Get("Allow"), "GET") {
		t.Fatalf("Allow = %q, want it to list GET", rec.Header().Get("Allow"))
	}

	var body errorEnvelope
	decodeJSON(t, rec, &body)
	if body.Error.Code != response.CodeMethodNotAllowed {
		t.Fatalf("error code = %q, want %q", body.Error.Code, response.CodeMethodNotAllowed)
	}
}

func TestAPIHealthUsesSuccessEnvelope(t *testing.T) {
	handler, _ := newTestHandler()

	rec := serve(handler, http.MethodGet, "/api/v1/health")

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}

	var body struct {
		Data map[string]string `json:"data"`
	}
	decodeJSON(t, rec, &body)
	if body.Data["status"] != "ok" {
		t.Fatalf("body = %s", rec.Body.String())
	}
}

func TestUnknownRouteReturnsJSON404WithRequestID(t *testing.T) {
	handler, _ := newTestHandler()

	rec := serve(handler, http.MethodGet, "/does-not-exist")

	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNotFound)
	}

	var body errorEnvelope
	decodeJSON(t, rec, &body)
	if body.Error.Code != response.CodeNotFound {
		t.Fatalf("error code = %q, want %q", body.Error.Code, response.CodeNotFound)
	}
	if body.Error.RequestID == "" || body.Error.RequestID != rec.Header().Get("X-Request-ID") {
		t.Fatalf("body request_id = %q, header = %q, want them equal and non-empty",
			body.Error.RequestID, rec.Header().Get("X-Request-ID"))
	}
}

func TestMiddlewareStackIsApplied(t *testing.T) {
	handler, _ := newTestHandler()

	rec := serve(handler, http.MethodGet, "/healthz")

	if rec.Header().Get("X-Request-ID") == "" {
		t.Error("X-Request-ID header missing")
	}
	if rec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Error("security headers missing")
	}
}

func TestCORSPreflightIsAnsweredBeforeRouting(t *testing.T) {
	handler, _ := newTestHandler()
	req := httptest.NewRequest(http.MethodOptions, "/api/v1/health", nil)
	req.Header.Set("Origin", testOrigin)
	req.Header.Set("Access-Control-Request-Method", "GET")
	rec := httptest.NewRecorder()

	handler.ServeHTTP(rec, req)

	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
	if rec.Header().Get("Access-Control-Allow-Origin") != testOrigin {
		t.Fatalf("Allow-Origin = %q", rec.Header().Get("Access-Control-Allow-Origin"))
	}
}

func TestModuleRoutesAreMountedUnderAPIPrefix(t *testing.T) {
	module := testModule{register: func(api *Router) {
		api.Get("/widgets/{id}", func(w http.ResponseWriter, r *http.Request) {
			response.OK(w, map[string]string{"id": r.PathValue("id")})
		})
	}}
	handler, _ := newTestHandler(module)

	rec := serve(handler, http.MethodGet, "/api/v1/widgets/42")
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}

	var body struct {
		Data map[string]string `json:"data"`
	}
	decodeJSON(t, rec, &body)
	if body.Data["id"] != "42" {
		t.Fatalf("path value id = %q, want 42", body.Data["id"])
	}

	if got := serve(handler, http.MethodGet, "/widgets/42").Code; got != http.StatusNotFound {
		t.Fatalf("unprefixed route status = %d, want %d", got, http.StatusNotFound)
	}
}

func TestPanicInModuleHandlerReturnsJSON500AndServerKeepsWorking(t *testing.T) {
	module := testModule{register: func(api *Router) {
		api.Get("/boom", func(http.ResponseWriter, *http.Request) { panic("kaboom") })
	}}
	handler, _ := newTestHandler(module)

	rec := serve(handler, http.MethodGet, "/api/v1/boom")

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
	var body errorEnvelope
	decodeJSON(t, rec, &body)
	if body.Error.Code != response.CodeInternal {
		t.Fatalf("error code = %q, want %q", body.Error.Code, response.CodeInternal)
	}

	if got := serve(handler, http.MethodGet, "/healthz").Code; got != http.StatusOK {
		t.Fatalf("health check after panic = %d, want %d", got, http.StatusOK)
	}
}

func TestRequestsAreLoggedWithRoute(t *testing.T) {
	handler, buf := newTestHandler()

	serve(handler, http.MethodGet, "/api/v1/health")

	var found bool
	for _, line := range strings.Split(strings.TrimSpace(buf.String()), "\n") {
		var entry map[string]any
		if err := json.Unmarshal([]byte(line), &entry); err != nil {
			t.Fatalf("log line is not valid JSON: %v\n%s", err, line)
		}
		if entry["msg"] == "http request" {
			found = true
			if entry["path"] != "/api/v1/health" || entry["route"] != "GET /api/v1/health" || entry["status"] != float64(200) {
				t.Fatalf("log entry = %v", entry)
			}
		}
	}
	if !found {
		t.Fatalf("no request log entry written: %s", buf.String())
	}
}
