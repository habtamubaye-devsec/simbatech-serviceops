package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestStatusRecorderDefaultsToOKAndCountsBytes(t *testing.T) {
	rec := newStatusRecorder(httptest.NewRecorder())

	if _, err := rec.Write([]byte("hello")); err != nil {
		t.Fatalf("Write() error = %v", err)
	}

	if rec.status != http.StatusOK || rec.bytes != 5 || !rec.wroteHeader {
		t.Fatalf("status=%d bytes=%d wroteHeader=%v", rec.status, rec.bytes, rec.wroteHeader)
	}
}

func TestStatusRecorderKeepsFirstStatus(t *testing.T) {
	rec := newStatusRecorder(httptest.NewRecorder())

	rec.WriteHeader(http.StatusNotFound)
	rec.WriteHeader(http.StatusInternalServerError)

	if rec.status != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", rec.status, http.StatusNotFound)
	}
}

func TestStatusRecorderIgnoresInformationalStatus(t *testing.T) {
	rec := newStatusRecorder(httptest.NewRecorder())

	rec.WriteHeader(http.StatusEarlyHints)

	if rec.wroteHeader {
		t.Fatal("a 1xx status must not count as the final response")
	}
}

func TestStatusRecorderUnwrap(t *testing.T) {
	inner := httptest.NewRecorder()

	if got := newStatusRecorder(inner).Unwrap(); got != http.ResponseWriter(inner) {
		t.Fatal("Unwrap() did not return the underlying writer")
	}
}

func TestHeaderWritten(t *testing.T) {
	rec := newStatusRecorder(httptest.NewRecorder())

	if headerWritten(rec) {
		t.Fatal("headerWritten() = true before any write")
	}

	rec.WriteHeader(http.StatusOK)
	if !headerWritten(rec) {
		t.Fatal("headerWritten() = false after WriteHeader")
	}

	if headerWritten(httptest.NewRecorder()) {
		t.Fatal("headerWritten() must be false for writers it does not recognize")
	}
}
