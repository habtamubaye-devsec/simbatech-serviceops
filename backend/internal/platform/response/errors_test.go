package response

import (
	"errors"
	"net/http"
	"strings"
	"testing"
)

func TestConstructorsSetStatusAndCode(t *testing.T) {
	tests := []struct {
		name       string
		err        *APIError
		wantStatus int
		wantCode   string
	}{
		{"BadRequest", BadRequest(""), http.StatusBadRequest, CodeBadRequest},
		{"InvalidJSON", InvalidJSON(""), http.StatusBadRequest, CodeInvalidJSON},
		{"Validation", Validation(nil), http.StatusUnprocessableEntity, CodeValidation},
		{"Unauthorized", Unauthorized(""), http.StatusUnauthorized, CodeUnauthorized},
		{"Forbidden", Forbidden(""), http.StatusForbidden, CodeForbidden},
		{"NotFound", NotFound(""), http.StatusNotFound, CodeNotFound},
		{"MethodNotAllowed", MethodNotAllowed(""), http.StatusMethodNotAllowed, CodeMethodNotAllowed},
		{"Conflict", Conflict(""), http.StatusConflict, CodeConflict},
		{"PayloadTooLarge", PayloadTooLarge(""), http.StatusRequestEntityTooLarge, CodePayloadTooLarge},
		{"UnsupportedMediaType", UnsupportedMediaType(""), http.StatusUnsupportedMediaType, CodeUnsupportedMediaType},
		{"TooManyRequests", TooManyRequests(""), http.StatusTooManyRequests, CodeRateLimited},
		{"Internal", Internal(), http.StatusInternalServerError, CodeInternal},
		{"ServiceUnavailable", ServiceUnavailable(""), http.StatusServiceUnavailable, CodeServiceUnavailable},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if tt.err.Status != tt.wantStatus || tt.err.Code != tt.wantCode {
				t.Fatalf("got %d/%s, want %d/%s", tt.err.Status, tt.err.Code, tt.wantStatus, tt.wantCode)
			}
			if tt.err.Message == "" {
				t.Fatal("Message must have a default value")
			}
		})
	}
}

func TestCustomMessageOverridesDefault(t *testing.T) {
	if got := NotFound("Work order not found.").Message; got != "Work order not found." {
		t.Fatalf("Message = %q", got)
	}
}

func TestWithCauseDoesNotMutateOriginal(t *testing.T) {
	base := Internal()
	cause := errors.New("connection refused")

	wrapped := base.WithCause(cause)

	if base.Unwrap() != nil {
		t.Fatal("WithCause mutated the original error")
	}
	if !errors.Is(wrapped, cause) {
		t.Fatal("errors.Is cannot find the cause")
	}
	if !strings.Contains(wrapped.Error(), "connection refused") {
		t.Fatalf("Error() = %q, want it to include the cause", wrapped.Error())
	}
}

func TestErrorStringWithoutCause(t *testing.T) {
	if got := NotFound("gone").Error(); got != "NOT_FOUND: gone" {
		t.Fatalf("Error() = %q", got)
	}
}
