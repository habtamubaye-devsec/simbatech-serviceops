package response

import (
	"fmt"
	"net/http"
)

// Machine-readable error codes returned to API clients. Clients should rely
// on these codes rather than on the human-readable messages.
const (
	CodeBadRequest           = "BAD_REQUEST"
	CodeInvalidJSON          = "INVALID_JSON"
	CodeValidation           = "VALIDATION_ERROR"
	CodeUnauthorized         = "UNAUTHORIZED"
	CodeForbidden            = "FORBIDDEN"
	CodeNotFound             = "NOT_FOUND"
	CodeMethodNotAllowed     = "METHOD_NOT_ALLOWED"
	CodeConflict             = "CONFLICT"
	CodePayloadTooLarge      = "PAYLOAD_TOO_LARGE"
	CodeUnsupportedMediaType = "UNSUPPORTED_MEDIA_TYPE"
	CodeRateLimited          = "RATE_LIMITED"
	CodeInternal             = "INTERNAL_ERROR"
	CodeServiceUnavailable   = "SERVICE_UNAVAILABLE"
)

// FieldError describes a problem with a single request field.
type FieldError struct {
	Field   string `json:"field"`
	Message string `json:"message"`
}

// APIError is an error that knows how it should be presented to a client.
// Handlers and services return it (directly or wrapped) and response.Error
// turns it into an HTTP response.
type APIError struct {
	Status  int
	Code    string
	Message string
	Details []FieldError

	// cause is the underlying error. It is logged but never sent to clients.
	cause error
}

// Error implements the error interface.
func (e *APIError) Error() string {
	if e.cause != nil {
		return fmt.Sprintf("%s: %s: %v", e.Code, e.Message, e.cause)
	}
	return fmt.Sprintf("%s: %s", e.Code, e.Message)
}

// Unwrap exposes the underlying cause to errors.Is and errors.As.
func (e *APIError) Unwrap() error {
	return e.cause
}

// WithCause returns a copy of the error that records the underlying cause
// for logging. The original value is left untouched, so shared errors stay
// safe to reuse.
func (e *APIError) WithCause(cause error) *APIError {
	clone := *e
	clone.cause = cause
	return &clone
}

// NewError builds an APIError with an arbitrary status and code.
func NewError(status int, code, message string) *APIError {
	return &APIError{Status: status, Code: code, Message: message}
}

func orDefault(message, fallback string) string {
	if message == "" {
		return fallback
	}
	return message
}

// BadRequest is for requests that cannot be processed as sent.
func BadRequest(message string) *APIError {
	return NewError(http.StatusBadRequest, CodeBadRequest, orDefault(message, "The request is invalid."))
}

// InvalidJSON is for request bodies that are not well-formed JSON.
func InvalidJSON(message string) *APIError {
	return NewError(http.StatusBadRequest, CodeInvalidJSON, orDefault(message, "The request body is not valid JSON."))
}

// Validation is for well-formed requests whose field values are invalid.
func Validation(details []FieldError) *APIError {
	err := NewError(http.StatusUnprocessableEntity, CodeValidation, "One or more fields are invalid.")
	err.Details = details
	return err
}

// Unauthorized is for missing or invalid credentials.
func Unauthorized(message string) *APIError {
	return NewError(http.StatusUnauthorized, CodeUnauthorized, orDefault(message, "Authentication is required."))
}

// Forbidden is for authenticated users who lack permission.
func Forbidden(message string) *APIError {
	return NewError(http.StatusForbidden, CodeForbidden, orDefault(message, "You do not have permission to perform this action."))
}

// NotFound is for missing resources. It is also the right response when a
// record belongs to another tenant, so existence is never revealed.
func NotFound(message string) *APIError {
	return NewError(http.StatusNotFound, CodeNotFound, orDefault(message, "The requested resource was not found."))
}

// MethodNotAllowed is for routes that do not support the request method.
func MethodNotAllowed(message string) *APIError {
	return NewError(http.StatusMethodNotAllowed, CodeMethodNotAllowed, orDefault(message, "The request method is not allowed for this resource."))
}

// Conflict is for requests that clash with current state, for example a
// duplicate customer number or an invalid work order status transition.
func Conflict(message string) *APIError {
	return NewError(http.StatusConflict, CodeConflict, orDefault(message, "The request conflicts with the current state of the resource."))
}

// PayloadTooLarge is for request bodies above the configured limit.
func PayloadTooLarge(message string) *APIError {
	return NewError(http.StatusRequestEntityTooLarge, CodePayloadTooLarge, orDefault(message, "The request body is too large."))
}

// UnsupportedMediaType is for bodies that are not application/json.
func UnsupportedMediaType(message string) *APIError {
	return NewError(http.StatusUnsupportedMediaType, CodeUnsupportedMediaType, orDefault(message, "Content-Type must be application/json."))
}

// TooManyRequests is for rate-limited clients.
func TooManyRequests(message string) *APIError {
	return NewError(http.StatusTooManyRequests, CodeRateLimited, orDefault(message, "Too many requests. Please try again later."))
}

// Internal is for unexpected failures. Its message is deliberately generic:
// internal details must never reach the client, so attach them with
// WithCause and they will be logged instead.
func Internal() *APIError {
	return NewError(http.StatusInternalServerError, CodeInternal, "An unexpected error occurred.")
}

// ServiceUnavailable is for dependencies that are not ready, such as the
// database during a readiness check.
func ServiceUnavailable(message string) *APIError {
	return NewError(http.StatusServiceUnavailable, CodeServiceUnavailable, orDefault(message, "The service is temporarily unavailable."))
}
