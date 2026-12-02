package middleware

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/requestid"
)

func TestRecoveryReturnsJSON500AndHidesPanicValue(t *testing.T) {
	log, buf := newTestLogger("info")
	handler := Chain(
		http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
			panic("pq: connection refused to db.internal:5432")
		}),
		RequestID(log), Recovery(),
	)

	req := httptest.NewRequest(http.MethodGet, "/x", nil)
	req.Header.Set(requestid.Header, "req-1")
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Fatalf("Content-Type = %q, want application/json", got)
	}
	if strings.Contains(rec.Body.String(), "db.internal") {
		t.Fatalf("panic value leaked to the client: %s", rec.Body.String())
	}

	var body struct {
		Error struct {
			Code      string `json:"code"`
			RequestID string `json:"request_id"`
		} `json:"error"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("body is not valid JSON: %v\n%s", err, rec.Body.String())
	}
	if body.Error.Code != "INTERNAL_ERROR" || body.Error.RequestID != "req-1" {
		t.Fatalf("error body = %+v", body.Error)
	}

	var logged bool
	for _, entry := range logEntries(t, buf) {
		if entry["msg"] == "panic recovered" {
			logged = true
			if stack, _ := entry["stack"].(string); stack == "" {
				t.Fatal("panic log entry has no stack trace")
			}
		}
	}
	if !logged {
		t.Fatalf("panic was not logged: %s", buf.String())
	}
}

func TestRecoveryPassesThroughWhenNoPanic(t *testing.T) {
	rec := httptest.NewRecorder()

	Recovery()(okHandler()).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))

	if rec.Code != http.StatusOK || rec.Body.String() != "ok" {
		t.Fatalf("status=%d body=%q", rec.Code, rec.Body.String())
	}
}

func TestRecoveryDoesNotWriteSecondBodyAfterResponseStarted(t *testing.T) {
	log, _ := newTestLogger("info")
	handler := Chain(
		http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			_, _ = w.Write([]byte("partial"))
			panic("late failure")
		}),
		RequestID(log), RequestLogger(), Recovery(),
	)

	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/x", nil))

	if rec.Code != http.StatusOK || rec.Body.String() != "partial" {
		t.Fatalf("status=%d body=%q, want the original response left untouched", rec.Code, rec.Body.String())
	}
}

func TestRecoveryRepanicsOnErrAbortHandler(t *testing.T) {
	handler := Recovery()(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		panic(http.ErrAbortHandler)
	}))

	defer func() {
		if got := recover(); got != http.ErrAbortHandler {
			t.Fatalf("recovered %v, want http.ErrAbortHandler", got)
		}
	}()

	handler.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, "/", nil))
	t.Fatal("expected http.ErrAbortHandler to propagate")
}
