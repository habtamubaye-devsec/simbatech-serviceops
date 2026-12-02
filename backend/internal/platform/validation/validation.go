// Package validation provides a small, dependency-free helper for checking
// request fields and reporting every problem at once.
package validation

import (
	"fmt"
	"net/mail"
	"strings"
	"unicode/utf8"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

// Validator collects field errors. Only the first error for each field is
// kept, so a client sees one clear message per field. Pass trimmed values.
type Validator struct {
	errs []response.FieldError
	seen map[string]bool
}

// New returns an empty Validator.
func New() *Validator {
	return &Validator{seen: make(map[string]bool)}
}

// Add records an error for field unless that field already has one.
func (v *Validator) Add(field, message string) {
	if v.seen[field] {
		return
	}
	v.seen[field] = true
	v.errs = append(v.errs, response.FieldError{Field: field, Message: message})
}

// Check records an error when ok is false. It is the escape hatch for
// custom rules.
func (v *Validator) Check(ok bool, field, message string) {
	if !ok {
		v.Add(field, message)
	}
}

// Required fails when value is empty or only whitespace.
func (v *Validator) Required(field, value string) {
	if strings.TrimSpace(value) == "" {
		v.Add(field, "is required")
	}
}

// MinLength fails when a non-empty value has fewer than min characters.
// Empty values are left to Required. Length counts characters (runes), so
// Amharic and other non-Latin text is measured correctly.
func (v *Validator) MinLength(field, value string, min int) {
	if value != "" && utf8.RuneCountInString(value) < min {
		v.Add(field, fmt.Sprintf("must be at least %d characters", min))
	}
}

// MaxLength fails when a value has more than max characters.
func (v *Validator) MaxLength(field, value string, max int) {
	if utf8.RuneCountInString(value) > max {
		v.Add(field, fmt.Sprintf("must be at most %d characters", max))
	}
}

// Email fails when a non-empty value is not a plain email address such as
// user@example.com. Display names like "Name <user@example.com>" are rejected.
func (v *Validator) Email(field, value string) {
	if value == "" {
		return
	}

	addr, err := mail.ParseAddress(value)
	if err != nil || addr.Address != value || len(value) > 254 {
		v.Add(field, "must be a valid email address")
		return
	}

	domain := addr.Address[strings.LastIndex(addr.Address, "@")+1:]
	if !strings.Contains(domain, ".") {
		v.Add(field, "must be a valid email address")
	}
}

// UUID fails when a non-empty value is not a canonical UUID such as
// 123e4567-e89b-12d3-a456-426614174000.
func (v *Validator) UUID(field, value string) {
	if value == "" {
		return
	}

	if _, err := uuid.Parse(value); err != nil || len(value) != 36 {
		v.Add(field, "must be a valid UUID")
	}
}

// OneOf fails when a non-empty value is not one of the allowed values.
func (v *Validator) OneOf(field, value string, allowed ...string) {
	if value == "" {
		return
	}

	for _, option := range allowed {
		if value == option {
			return
		}
	}

	v.Add(field, "must be one of: "+strings.Join(allowed, ", "))
}

// InRange fails when value is outside the inclusive range min to max.
func (v *Validator) InRange(field string, value, min, max int) {
	if value < min || value > max {
		v.Add(field, fmt.Sprintf("must be between %d and %d", min, max))
	}
}

// Valid reports whether no errors have been recorded.
func (v *Validator) Valid() bool {
	return len(v.errs) == 0
}

// Err returns nil when valid, otherwise a 422 response.APIError carrying
// every field error.
func (v *Validator) Err() error {
	if len(v.errs) == 0 {
		return nil
	}
	return response.Validation(v.errs)
}
