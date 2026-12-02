package middleware

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/requestid"
)

func serveWithRequestID(t *testing.T, incoming string) (seen string, header string) {
	t.Helper()

	log, _ := newTestLogger("info")
	handler := RequestID(log)(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		seen = requestid.FromContext(r.Context())
	}))

	req := httptest.NewRequest(http.MethodGet, "/", nil)
	if incoming != "" {
		req.Header.Set(requestid.Header, incoming)
	}
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	return seen, rec.Header().Get(requestid.Header)
}

func TestRequestIDGeneratesIDWhenMissing(t *testing.T) {
	seen, header := serveWithRequestID(t, "")

	if _, err := uuid.Parse(seen); err != nil {
		t.Fatalf("generated ID %q is not a UUID: %v", seen, err)
	}
	if header != seen {
		t.Fatalf("response header = %q, want %q", header, seen)
	}
}

func TestRequestIDKeepsValidIncomingID(t *testing.T) {
	seen, header := serveWithRequestID(t, "client-req_1.2")

	if seen != "client-req_1.2" || header != "client-req_1.2" {
		t.Fatalf("seen=%q header=%q, want the incoming ID to be kept", seen, header)
	}
}

func TestRequestIDReplacesInvalidIncomingID(t *testing.T) {
	invalid := []string{"bad id!", "<script>", strings.Repeat("a", maxRequestIDLength+1)}

	for _, incoming := range invalid {
		seen, _ := serveWithRequestID(t, incoming)

		if seen == incoming {
			t.Errorf("invalid ID %q was kept", incoming)
		}
		if _, err := uuid.Parse(seen); err != nil {
			t.Errorf("replacement for %q is not a UUID: %q", incoming, seen)
		}
	}
}

func TestRequestIDAddsIDToContextLogger(t *testing.T) {
	log, buf := newTestLogger("info")
	handler := RequestID(log)(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		logger.FromContext(r.Context()).Info("inside handler")
	}))

	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set(requestid.Header, "abc-123")
	handler.ServeHTTP(httptest.NewRecorder(), req)

	entries := logEntries(t, buf)
	if len(entries) != 1 || entries[0]["request_id"] != "abc-123" {
		t.Fatalf("entries = %v, want one entry carrying request_id=abc-123", entries)
	}
}
