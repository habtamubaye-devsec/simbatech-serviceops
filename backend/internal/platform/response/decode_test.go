package response

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type samplePayload struct {
	Name string `json:"name"`
	Age  int    `json:"age"`
}

func jsonRequest(body, contentType string) *http.Request {
	r := httptest.NewRequest(http.MethodPost, "/x", strings.NewReader(body))
	if contentType != "" {
		r.Header.Set("Content-Type", contentType)
	}
	return r
}

func asAPIError(t *testing.T, err error) *APIError {
	t.Helper()

	var apiErr *APIError
	if !errors.As(err, &apiErr) {
		t.Fatalf("error = %v (%T), want *APIError", err, err)
	}
	return apiErr
}

func TestDecodeJSONAcceptsValidBody(t *testing.T) {
	for _, contentType := range []string{"application/json", "application/json; charset=utf-8"} {
		var dst samplePayload

		err := DecodeJSON(jsonRequest(`{"name":"Abebe","age":30}`, contentType), &dst)
		if err != nil {
			t.Fatalf("DecodeJSON(%q) error = %v", contentType, err)
		}
		if dst.Name != "Abebe" || dst.Age != 30 {
			t.Fatalf("dst = %+v", dst)
		}
	}
}

func TestDecodeJSONRejectsBadInput(t *testing.T) {
	tests := []struct {
		name        string
		body        string
		contentType string
		wantStatus  int
		wantCode    string
	}{
		{"empty body", ``, "application/json", http.StatusBadRequest, CodeBadRequest},
		{"truncated JSON", `{"name":`, "application/json", http.StatusBadRequest, CodeInvalidJSON},
		{"syntax error", `{"name" "x"}`, "application/json", http.StatusBadRequest, CodeInvalidJSON},
		{"trailing data", `{"name":"a"}{"name":"b"}`, "application/json", http.StatusBadRequest, CodeInvalidJSON},
		{"top-level array", `[1,2]`, "application/json", http.StatusBadRequest, CodeInvalidJSON},
		{"unknown field", `{"nme":"x"}`, "application/json", http.StatusUnprocessableEntity, CodeValidation},
		{"wrong field type", `{"age":"thirty"}`, "application/json", http.StatusUnprocessableEntity, CodeValidation},
		{"plain text content type", `{"name":"a"}`, "text/plain", http.StatusUnsupportedMediaType, CodeUnsupportedMediaType},
		{"missing content type", `{"name":"a"}`, "", http.StatusUnsupportedMediaType, CodeUnsupportedMediaType},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var dst samplePayload

			apiErr := asAPIError(t, DecodeJSON(jsonRequest(tt.body, tt.contentType), &dst))

			if apiErr.Status != tt.wantStatus || apiErr.Code != tt.wantCode {
				t.Fatalf("got %d/%s, want %d/%s", apiErr.Status, apiErr.Code, tt.wantStatus, tt.wantCode)
			}
		})
	}
}

func TestDecodeJSONReportsFieldForTypeMismatch(t *testing.T) {
	var dst samplePayload

	apiErr := asAPIError(t, DecodeJSON(jsonRequest(`{"age":"thirty"}`, "application/json"), &dst))

	if len(apiErr.Details) != 1 || apiErr.Details[0].Field != "age" ||
		apiErr.Details[0].Message != "must be of type number" {
		t.Fatalf("Details = %+v", apiErr.Details)
	}
}

func TestDecodeJSONReportsUnknownField(t *testing.T) {
	var dst samplePayload

	apiErr := asAPIError(t, DecodeJSON(jsonRequest(`{"tenant_id":"x"}`, "application/json"), &dst))

	if len(apiErr.Details) != 1 || apiErr.Details[0].Field != "tenant_id" {
		t.Fatalf("Details = %+v", apiErr.Details)
	}
}

func TestDecodeJSONRejectsOversizedBody(t *testing.T) {
	var dst samplePayload
	rec := httptest.NewRecorder()
	r := jsonRequest(`{"name":"abcdefghijklmnopqrstuvwxyz"}`, "application/json")
	r.Body = http.MaxBytesReader(rec, r.Body, 8)

	apiErr := asAPIError(t, DecodeJSON(r, &dst))

	if apiErr.Status != http.StatusRequestEntityTooLarge || apiErr.Code != CodePayloadTooLarge {
		t.Fatalf("got %d/%s", apiErr.Status, apiErr.Code)
	}
}
