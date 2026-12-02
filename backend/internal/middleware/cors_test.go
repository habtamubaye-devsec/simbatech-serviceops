package middleware

import (
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"
)

const allowedOrigin = "http://localhost:3000"

func corsHandler(called *bool) http.Handler {
	return CORS([]string{allowedOrigin, "https://app.example.com"})(
		http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			*called = true
			_, _ = w.Write([]byte("ok"))
		}))
}

func TestCORSIgnoresRequestsWithoutOrigin(t *testing.T) {
	var called bool
	rec := httptest.NewRecorder()

	corsHandler(&called).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/x", nil))

	if !called || rec.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("called=%v headers=%v", called, rec.Header())
	}
}

func TestCORSAllowsListedOrigin(t *testing.T) {
	var called bool
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/x", nil)
	req.Header.Set("Origin", allowedOrigin)

	corsHandler(&called).ServeHTTP(rec, req)

	headers := rec.Header()
	if !called {
		t.Fatal("handler was not called")
	}
	if headers.Get("Access-Control-Allow-Origin") != allowedOrigin {
		t.Fatalf("Allow-Origin = %q", headers.Get("Access-Control-Allow-Origin"))
	}
	if headers.Get("Access-Control-Allow-Credentials") != "true" {
		t.Fatal("Allow-Credentials must be true")
	}
	if headers.Get("Access-Control-Expose-Headers") == "" {
		t.Fatal("Expose-Headers must be set")
	}
	if !slices.Contains(headers.Values("Vary"), "Origin") {
		t.Fatalf("Vary = %v, want it to include Origin", headers.Values("Vary"))
	}
}

func TestCORSDoesNotAddHeadersForUnknownOrigin(t *testing.T) {
	var called bool
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/x", nil)
	req.Header.Set("Origin", "https://evil.example")

	corsHandler(&called).ServeHTTP(rec, req)

	if rec.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("unknown origin must not receive Allow-Origin")
	}
	if !slices.Contains(rec.Header().Values("Vary"), "Origin") {
		t.Fatal("Vary: Origin must still be set")
	}
}

func TestCORSAnswersPreflightForListedOrigin(t *testing.T) {
	var called bool
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodOptions, "/api/v1/customers", nil)
	req.Header.Set("Origin", allowedOrigin)
	req.Header.Set("Access-Control-Request-Method", "POST")
	req.Header.Set("Access-Control-Request-Headers", "content-type")

	corsHandler(&called).ServeHTTP(rec, req)

	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
	if called {
		t.Fatal("preflight must not reach the handler")
	}

	headers := rec.Header()
	if headers.Get("Access-Control-Allow-Origin") != allowedOrigin ||
		headers.Get("Access-Control-Allow-Methods") != corsAllowedMethods ||
		headers.Get("Access-Control-Allow-Headers") != corsAllowedHeaders ||
		headers.Get("Access-Control-Max-Age") != corsMaxAge {
		t.Fatalf("preflight headers = %v", headers)
	}
}

func TestCORSRejectsPreflightFromUnknownOrigin(t *testing.T) {
	var called bool
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodOptions, "/api/v1/customers", nil)
	req.Header.Set("Origin", "https://evil.example")
	req.Header.Set("Access-Control-Request-Method", "POST")

	corsHandler(&called).ServeHTTP(rec, req)

	if rec.Code != http.StatusForbidden || called {
		t.Fatalf("status=%d called=%v, want 403 and no handler call", rec.Code, called)
	}
	if rec.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("rejected preflight must not receive Allow-Origin")
	}
}

func TestCORSTreatsPlainOptionsAsNormalRequest(t *testing.T) {
	var called bool
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodOptions, "/x", nil)
	req.Header.Set("Origin", allowedOrigin)

	corsHandler(&called).ServeHTTP(rec, req)

	if !called {
		t.Fatal("OPTIONS without Access-Control-Request-Method is not a preflight")
	}
}
