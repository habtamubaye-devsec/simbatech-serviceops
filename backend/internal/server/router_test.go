package server

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/middleware"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

func okRoute(w http.ResponseWriter, _ *http.Request) {
	_, _ = w.Write([]byte("ok"))
}

func tagMiddleware(tag string) middleware.Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Add("X-Order", tag)
			next.ServeHTTP(w, r)
		})
	}
}

func mustPanic(t *testing.T, name string, fn func()) {
	t.Helper()

	defer func() {
		if recover() == nil {
			t.Errorf("%s: expected a panic", name)
		}
	}()
	fn()
}

func TestRouterGroupsJoinPrefixesAndSupportEmptyPath(t *testing.T) {
	root := NewRouter()
	customers := root.Group("/api/v1").Group("/customers")
	customers.Get("", okRoute)
	customers.Get("/{id}", func(w http.ResponseWriter, r *http.Request) {
		response.OK(w, map[string]string{"id": r.PathValue("id")})
	})

	if got := serve(root, http.MethodGet, "/api/v1/customers").Code; got != http.StatusOK {
		t.Fatalf("collection route status = %d, want %d", got, http.StatusOK)
	}

	rec := serve(root, http.MethodGet, "/api/v1/customers/abc")
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"id":"abc"`) {
		t.Fatalf("item route status=%d body=%s", rec.Code, rec.Body.String())
	}
}

func TestRouterAppliesGroupMiddlewareInOrder(t *testing.T) {
	root := NewRouter()
	root.Get("/open", okRoute)
	api := root.Group("/api/v1", tagMiddleware("api"))
	admin := api.Group("/admin", tagMiddleware("admin"))
	admin.Get("/stats", okRoute)

	if got := serve(root, http.MethodGet, "/open").Header().Values("X-Order"); len(got) != 0 {
		t.Fatalf("root route ran group middleware: %v", got)
	}

	got := serve(root, http.MethodGet, "/api/v1/admin/stats").Header().Values("X-Order")
	if len(got) != 2 || got[0] != "api" || got[1] != "admin" {
		t.Fatalf("X-Order = %v, want [api admin]", got)
	}
}

func TestRouterReturnsJSON404ForUnknownPath(t *testing.T) {
	root := NewRouter()
	root.Get("/x", okRoute)

	rec := serve(root, http.MethodGet, "/missing")

	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNotFound)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Fatalf("Content-Type = %q, want application/json", got)
	}

	var body errorEnvelope
	decodeJSON(t, rec, &body)
	if body.Error.Code != response.CodeNotFound {
		t.Fatalf("error code = %q", body.Error.Code)
	}
}

func TestRouterReturnsJSON405WithAllowHeader(t *testing.T) {
	root := NewRouter()
	root.Get("/x", okRoute)
	root.Post("/x", okRoute)

	rec := serve(root, http.MethodDelete, "/x")

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusMethodNotAllowed)
	}
	allow := rec.Header().Get("Allow")
	if !strings.Contains(allow, "GET") || !strings.Contains(allow, "POST") {
		t.Fatalf("Allow = %q, want GET and POST", allow)
	}

	var body errorEnvelope
	decodeJSON(t, rec, &body)
	if body.Error.Code != response.CodeMethodNotAllowed {
		t.Fatalf("error code = %q", body.Error.Code)
	}
}

func TestRouterMethodHelpersRegisterTheirMethods(t *testing.T) {
	root := NewRouter()
	root.Get("/r", okRoute)
	root.Post("/r", okRoute)
	root.Put("/r", okRoute)
	root.Patch("/r", okRoute)
	root.Delete("/r", okRoute)

	for _, method := range []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete} {
		rec := httptest.NewRecorder()
		root.ServeHTTP(rec, httptest.NewRequest(method, "/r", nil))
		if rec.Code != http.StatusOK {
			t.Errorf("%s /r status = %d, want %d", method, rec.Code, http.StatusOK)
		}
	}
}

func TestRouterPanicsOnInvalidRegistration(t *testing.T) {
	mustPanic(t, "empty method", func() { NewRouter().Handle("", "/x", http.HandlerFunc(okRoute)) })
	mustPanic(t, "method with space", func() { NewRouter().Handle("GET /", "/x", http.HandlerFunc(okRoute)) })
	mustPanic(t, "path without slash", func() { NewRouter().Get("x", okRoute) })
	mustPanic(t, "empty path on root", func() { NewRouter().Get("", okRoute) })
	mustPanic(t, "group without leading slash", func() { NewRouter().Group("api") })
	mustPanic(t, "group with trailing slash", func() { NewRouter().Group("/api/") })
	mustPanic(t, "group root only", func() { NewRouter().Group("/") })
}
