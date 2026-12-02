package server

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type readinessBody struct {
	Status string            `json:"status"`
	Checks map[string]string `json:"checks"`
}

func callReady(checks ...ReadinessCheck) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	readyz(checks).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/readyz", nil))
	return rec
}

func TestReadyzIsReadyWithoutChecks(t *testing.T) {
	rec := callReady()

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}

	var body readinessBody
	decodeJSON(t, rec, &body)
	if body.Status != "ready" || len(body.Checks) != 0 {
		t.Fatalf("body = %+v", body)
	}
}

func TestReadyzReportsEachPassingCheck(t *testing.T) {
	rec := callReady(
		ReadinessCheck{Name: "database", Check: func(context.Context) error { return nil }},
		ReadinessCheck{Name: "storage", Check: func(context.Context) error { return nil }},
	)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}

	var body readinessBody
	decodeJSON(t, rec, &body)
	if body.Status != "ready" || body.Checks["database"] != "ok" || body.Checks["storage"] != "ok" {
		t.Fatalf("body = %+v", body)
	}
}

func TestReadyzReturns503AndHidesFailureDetails(t *testing.T) {
	rec := callReady(
		ReadinessCheck{Name: "database", Check: func(context.Context) error {
			return errors.New("dial tcp 10.0.0.5:5432: connection refused")
		}},
		ReadinessCheck{Name: "storage", Check: func(context.Context) error { return nil }},
	)

	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusServiceUnavailable)
	}
	if strings.Contains(rec.Body.String(), "10.0.0.5") {
		t.Fatalf("failure details leaked to the client: %s", rec.Body.String())
	}

	var body readinessBody
	decodeJSON(t, rec, &body)
	if body.Status != "unavailable" || body.Checks["database"] != "failed" || body.Checks["storage"] != "ok" {
		t.Fatalf("body = %+v", body)
	}
}

func TestReadyzGivesChecksADeadline(t *testing.T) {
	var hasDeadline bool

	callReady(ReadinessCheck{Name: "probe", Check: func(ctx context.Context) error {
		_, hasDeadline = ctx.Deadline()
		return nil
	}})

	if !hasDeadline {
		t.Fatal("readiness checks must run with a deadline")
	}
}
