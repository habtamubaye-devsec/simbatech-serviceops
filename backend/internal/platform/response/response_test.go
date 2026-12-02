package response

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/requestid"
)

// newRequest returns a request whose context carries a request ID and a
// logger that discards output, which keeps test output quiet.
func newRequest() *http.Request {
	r := httptest.NewRequest(http.MethodGet, "/api/v1/customers", nil)
	ctx := logger.WithContext(r.Context(), slog.New(slog.NewTextHandler(io.Discard, nil)))
	ctx = requestid.WithContext(ctx, "req-42")
	return r.WithContext(ctx)
}

func decodeBody(t *testing.T, rec *httptest.ResponseRecorder) map[string]any {
	t.Helper()

	var body map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("response body is not valid JSON: %v\n%s", err, rec.Body.String())
	}
	return body
}

func errorObject(t *testing.T, rec *httptest.ResponseRecorder) map[string]any {
	t.Helper()

	obj, ok := decodeBody(t, rec)["error"].(map[string]any)
	if !ok {
		t.Fatalf("response has no error object: %s", rec.Body.String())
	}
	return obj
}

func TestOKWrapsDataInEnvelope(t *testing.T) {
	rec := httptest.NewRecorder()

	OK(rec, map[string]string{"status": "ok"})

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Fatalf("Content-Type = %q, want application/json", got)
	}

	body := decodeBody(t, rec)
	data, ok := body["data"].(map[string]any)
	if !ok || data["status"] != "ok" {
		t.Fatalf("body = %v", body)
	}
	if _, hasMeta := body["meta"]; hasMeta {
		t.Fatalf("meta must be omitted for single resources: %v", body)
	}
}

func TestCreatedReturns201(t *testing.T) {
	rec := httptest.NewRecorder()

	Created(rec, map[string]string{"id": "1"})

	if rec.Code != http.StatusCreated {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusCreated)
	}
}

func TestNoContentHasNoBody(t *testing.T) {
	rec := httptest.NewRecorder()

	NoContent(rec)

	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
	if rec.Body.Len() != 0 {
		t.Fatalf("body = %q, want empty", rec.Body.String())
	}
}

func TestPaginatedIncludesMeta(t *testing.T) {
	rec := httptest.NewRecorder()

	Paginated(rec, []string{"a", "b"}, NewMeta(2, 20, 45))

	meta, ok := decodeBody(t, rec)["meta"].(map[string]any)
	if !ok {
		t.Fatalf("meta missing: %s", rec.Body.String())
	}
	if meta["page"] != float64(2) || meta["page_size"] != float64(20) ||
		meta["total_items"] != float64(45) || meta["total_pages"] != float64(3) {
		t.Fatalf("meta = %v", meta)
	}
}

func TestNewMetaHandlesZeroPageSize(t *testing.T) {
	if got := NewMeta(1, 0, 10).TotalPages; got != 0 {
		t.Fatalf("TotalPages = %d, want 0", got)
	}
}

func TestNewMetaRoundsPagesUp(t *testing.T) {
	tests := []struct {
		total    int64
		pageSize int
		want     int
	}{
		{0, 20, 0},
		{1, 20, 1},
		{20, 20, 1},
		{21, 20, 2},
	}

	for _, tt := range tests {
		if got := NewMeta(1, tt.pageSize, tt.total).TotalPages; got != tt.want {
			t.Errorf("NewMeta(1, %d, %d).TotalPages = %d, want %d", tt.pageSize, tt.total, got, tt.want)
		}
	}
}

func TestErrorWritesAPIError(t *testing.T) {
	rec := httptest.NewRecorder()

	Error(rec, newRequest(), NotFound("Customer not found."))

	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNotFound)
	}

	obj := errorObject(t, rec)
	if obj["code"] != CodeNotFound || obj["message"] != "Customer not found." {
		t.Fatalf("error = %v", obj)
	}
	if obj["request_id"] != "req-42" {
		t.Fatalf("request_id = %v, want req-42", obj["request_id"])
	}
}

func TestErrorIncludesValidationDetails(t *testing.T) {
	rec := httptest.NewRecorder()

	Error(rec, newRequest(), Validation([]FieldError{{Field: "email", Message: "is required"}}))

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusUnprocessableEntity)
	}

	details, ok := errorObject(t, rec)["details"].([]any)
	if !ok || len(details) != 1 {
		t.Fatalf("details = %v", errorObject(t, rec)["details"])
	}
	first := details[0].(map[string]any)
	if first["field"] != "email" || first["message"] != "is required" {
		t.Fatalf("details[0] = %v", first)
	}
}

func TestErrorUnwrapsWrappedAPIError(t *testing.T) {
	rec := httptest.NewRecorder()
	err := fmt.Errorf("customer service: %w", Conflict("Customer number already exists."))

	Error(rec, newRequest(), err)

	if rec.Code != http.StatusConflict {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusConflict)
	}
	if errorObject(t, rec)["code"] != CodeConflict {
		t.Fatalf("body = %s", rec.Body.String())
	}
}

func TestErrorHidesInternalDetails(t *testing.T) {
	rec := httptest.NewRecorder()
	secret := errors.New("pq: password authentication failed for user simbatech")

	Error(rec, newRequest(), secret)

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
	if strings.Contains(rec.Body.String(), "pq:") || strings.Contains(rec.Body.String(), "password") {
		t.Fatalf("internal error leaked to client: %s", rec.Body.String())
	}

	obj := errorObject(t, rec)
	if obj["code"] != CodeInternal || obj["message"] != "An unexpected error occurred." {
		t.Fatalf("error = %v", obj)
	}
}

func TestErrorOmitsRequestIDWhenMissing(t *testing.T) {
	rec := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodGet, "/x", nil)

	Error(rec, r, BadRequest(""))

	if _, has := errorObject(t, rec)["request_id"]; has {
		t.Fatalf("request_id should be omitted when no ID is in the context: %s", rec.Body.String())
	}
}

func TestJSONReturns500WhenBodyCannotBeEncoded(t *testing.T) {
	rec := httptest.NewRecorder()

	JSON(rec, http.StatusOK, map[string]any{"bad": make(chan int)})

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
	if errorObject(t, rec)["code"] != CodeInternal {
		t.Fatalf("body = %s", rec.Body.String())
	}
}
