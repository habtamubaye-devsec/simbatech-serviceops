package validation

import (
	"errors"
	"net/http"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

func fieldMessages(t *testing.T, v *Validator) map[string]string {
	t.Helper()

	out := make(map[string]string)
	if v.Valid() {
		return out
	}

	var apiErr *response.APIError
	if !errors.As(v.Err(), &apiErr) {
		t.Fatalf("Err() = %v, want *response.APIError", v.Err())
	}
	for _, d := range apiErr.Details {
		out[d.Field] = d.Message
	}
	return out
}

func TestValidatorStartsValid(t *testing.T) {
	v := New()

	if !v.Valid() || v.Err() != nil {
		t.Fatal("new Validator should be valid with a nil Err()")
	}
}

func TestErrReturnsValidationAPIError(t *testing.T) {
	v := New()
	v.Required("name", "  ")

	var apiErr *response.APIError
	if !errors.As(v.Err(), &apiErr) {
		t.Fatalf("Err() = %v", v.Err())
	}
	if apiErr.Status != http.StatusUnprocessableEntity || apiErr.Code != response.CodeValidation {
		t.Fatalf("got %d/%s", apiErr.Status, apiErr.Code)
	}
}

func TestRequired(t *testing.T) {
	v := New()
	v.Required("name", "")
	v.Required("city", "   ")
	v.Required("ok", "Addis Ababa")

	got := fieldMessages(t, v)
	if got["name"] != "is required" || got["city"] != "is required" {
		t.Fatalf("errors = %v", got)
	}
	if _, bad := got["ok"]; bad {
		t.Fatalf("ok should pass: %v", got)
	}
}

func TestLengthChecksCountCharacters(t *testing.T) {
	v := New()
	v.MinLength("short", "ab", 3)
	v.MaxLength("long", "abcdef", 5)
	v.MaxLength("amharic", "አዲስ አበባ", 7) // 7 characters, many more bytes
	v.MinLength("empty", "", 3)          // left to Required

	got := fieldMessages(t, v)
	if got["short"] != "must be at least 3 characters" {
		t.Fatalf("short = %q", got["short"])
	}
	if got["long"] != "must be at most 5 characters" {
		t.Fatalf("long = %q", got["long"])
	}
	if _, bad := got["amharic"]; bad {
		t.Fatalf("amharic text should pass by character count: %v", got)
	}
	if _, bad := got["empty"]; bad {
		t.Fatalf("empty value should be skipped by MinLength: %v", got)
	}
}

func TestEmail(t *testing.T) {
	valid := []string{"user@example.com", "first.last@sub.example.co.et", ""}
	invalid := []string{"plain", "user@", "@example.com", "user@localhost", "Name <user@example.com>", "a b@example.com"}

	for _, value := range valid {
		v := New()
		v.Email("email", value)
		if !v.Valid() {
			t.Errorf("Email(%q) should be valid", value)
		}
	}
	for _, value := range invalid {
		v := New()
		v.Email("email", value)
		if v.Valid() {
			t.Errorf("Email(%q) should be invalid", value)
		}
	}
}

func TestUUID(t *testing.T) {
	valid := []string{"123e4567-e89b-12d3-a456-426614174000", ""}
	invalid := []string{"123", "not-a-uuid", "123e4567e89b12d3a456426614174000", "urn:uuid:123e4567-e89b-12d3-a456-426614174000"}

	for _, value := range valid {
		v := New()
		v.UUID("id", value)
		if !v.Valid() {
			t.Errorf("UUID(%q) should be valid", value)
		}
	}
	for _, value := range invalid {
		v := New()
		v.UUID("id", value)
		if v.Valid() {
			t.Errorf("UUID(%q) should be invalid", value)
		}
	}
}

func TestOneOf(t *testing.T) {
	v := New()
	v.OneOf("priority", "urgent", "low", "normal", "high", "critical")
	v.OneOf("status", "active", "active", "inactive")
	v.OneOf("blank", "", "a", "b")

	got := fieldMessages(t, v)
	if got["priority"] != "must be one of: low, normal, high, critical" {
		t.Fatalf("priority = %q", got["priority"])
	}
	if len(got) != 1 {
		t.Fatalf("errors = %v, want only priority", got)
	}
}

func TestInRange(t *testing.T) {
	v := New()
	v.InRange("page_size", 500, 1, 100)
	v.InRange("page", 1, 1, 100)

	got := fieldMessages(t, v)
	if got["page_size"] != "must be between 1 and 100" || len(got) != 1 {
		t.Fatalf("errors = %v", got)
	}
}

func TestCheckRecordsCustomRuleFailure(t *testing.T) {
	v := New()
	v.Check(false, "end_time", "must be after start_time")
	v.Check(true, "start_time", "never shown")

	got := fieldMessages(t, v)
	if got["end_time"] != "must be after start_time" || len(got) != 1 {
		t.Fatalf("errors = %v", got)
	}
}

func TestOnlyFirstErrorPerFieldIsKept(t *testing.T) {
	v := New()
	v.Required("email", "")
	v.Email("email", "not-an-email")
	v.MinLength("email", "x", 5)

	var apiErr *response.APIError
	if !errors.As(v.Err(), &apiErr) {
		t.Fatalf("Err() = %v", v.Err())
	}
	if len(apiErr.Details) != 1 || apiErr.Details[0].Message != "is required" {
		t.Fatalf("Details = %+v, want a single 'is required' error", apiErr.Details)
	}
}
