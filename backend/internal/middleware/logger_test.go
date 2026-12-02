package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func statusHandler(status int) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(status)
	})
}

func TestRequestLoggerLogsRequestDetails(t *testing.T) {
	log, buf := newTestLogger("info")
	mux := http.NewServeMux()
	mux.Handle("GET /api/v1/ping", okHandler())

	handler := Chain(mux, RequestID(log), RequestLogger())
	req := httptest.NewRequest(http.MethodGet, "/api/v1/ping", nil)
	req.RemoteAddr = "192.0.2.10:54321"
	req.Header.Set("User-Agent", "test-agent")
	handler.ServeHTTP(httptest.NewRecorder(), req)

	entries := logEntries(t, buf)
	if len(entries) != 1 {
		t.Fatalf("entries = %v, want exactly one", entries)
	}

	entry := entries[0]
	checks := map[string]any{
		"msg":        "http request",
		"level":      "INFO",
		"method":     "GET",
		"path":       "/api/v1/ping",
		"status":     float64(200),
		"bytes":      float64(2),
		"remote_ip":  "192.0.2.10",
		"user_agent": "test-agent",
		"route":      "GET /api/v1/ping",
	}
	for key, want := range checks {
		if entry[key] != want {
			t.Errorf("%s = %v, want %v", key, entry[key], want)
		}
	}
	if _, ok := entry["request_id"].(string); !ok {
		t.Errorf("request_id missing: %v", entry)
	}
	if _, ok := entry["duration_ms"].(float64); !ok {
		t.Errorf("duration_ms missing: %v", entry)
	}
}

func TestRequestLoggerLevelFollowsStatus(t *testing.T) {
	tests := []struct {
		status int
		want   string
	}{
		{http.StatusOK, "INFO"},
		{http.StatusNotFound, "WARN"},
		{http.StatusInternalServerError, "ERROR"},
	}

	for _, tt := range tests {
		log, buf := newTestLogger("debug")
		handler := Chain(statusHandler(tt.status), RequestID(log), RequestLogger())

		handler.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, "/x", nil))

		entries := logEntries(t, buf)
		if len(entries) != 1 || entries[0]["level"] != tt.want {
			t.Errorf("status %d: entries = %v, want level %s", tt.status, entries, tt.want)
		}
	}
}

func TestRequestLoggerDoesNotLogQueryString(t *testing.T) {
	log, buf := newTestLogger("info")
	handler := Chain(okHandler(), RequestID(log), RequestLogger())

	handler.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, "/x?token=super-secret", nil))

	if entries := logEntries(t, buf); len(entries) != 1 || entries[0]["path"] != "/x" {
		t.Fatalf("entries = %v", entries)
	}
	if contains(buf.String(), "super-secret") {
		t.Fatalf("query string leaked into logs: %s", buf.String())
	}
}

func TestRequestLoggerLogsHealthProbesAtDebugLevel(t *testing.T) {
	infoLog, infoBuf := newTestLogger("info")
	Chain(okHandler(), RequestID(infoLog), RequestLogger()).
		ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, "/healthz", nil))
	if infoBuf.Len() != 0 {
		t.Fatalf("probe was logged at info level: %s", infoBuf.String())
	}

	debugLog, debugBuf := newTestLogger("debug")
	Chain(okHandler(), RequestID(debugLog), RequestLogger()).
		ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, "/healthz", nil))
	entries := logEntries(t, debugBuf)
	if len(entries) != 1 || entries[0]["level"] != "DEBUG" {
		t.Fatalf("entries = %v, want one DEBUG entry", entries)
	}
}

func TestRequestLoggerTruncatesLongUserAgent(t *testing.T) {
	log, buf := newTestLogger("info")
	handler := Chain(okHandler(), RequestID(log), RequestLogger())

	req := httptest.NewRequest(http.MethodGet, "/x", nil)
	longAgent := make([]byte, 1000)
	for i := range longAgent {
		longAgent[i] = 'a'
	}
	req.Header.Set("User-Agent", string(longAgent))
	handler.ServeHTTP(httptest.NewRecorder(), req)

	agent, _ := logEntries(t, buf)[0]["user_agent"].(string)
	if len(agent) != maxUserAgentLength {
		t.Fatalf("len(user_agent) = %d, want %d", len(agent), maxUserAgentLength)
	}
}

func contains(s, substr string) bool {
	return len(substr) > 0 && len(s) >= len(substr) && indexOf(s, substr) >= 0
}

func indexOf(s, substr string) int {
	for i := 0; i+len(substr) <= len(s); i++ {
		if s[i:i+len(substr)] == substr {
			return i
		}
	}
	return -1
}
