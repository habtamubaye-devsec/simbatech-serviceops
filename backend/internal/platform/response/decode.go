package response

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"reflect"
	"strings"
)

// DecodeJSON reads a single JSON object from the request body into dst.
//
// It is strict on purpose:
//   - Content-Type must be application/json. Browsers cannot send that type
//     cross-origin without a CORS preflight, which is a useful CSRF defense.
//   - Unknown fields are rejected, so typos and mass-assignment attempts
//     (for example an extra "tenant_id") fail loudly.
//   - Trailing data after the first JSON value is rejected.
//
// The returned error is always an *APIError, ready for response.Error. The
// request body size is limited by middleware, which wraps r.Body.
func DecodeJSON(r *http.Request, dst any) error {
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		return UnsupportedMediaType("")
	}

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(dst); err != nil {
		return mapDecodeError(err)
	}

	// A second Decode must hit the end of the body.
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		if err != nil {
			var maxErr *http.MaxBytesError
			if errors.As(err, &maxErr) {
				return mapDecodeError(err)
			}
		}
		return InvalidJSON("Request body must contain a single JSON object.")
	}

	return nil
}

func mapDecodeError(err error) *APIError {
	var (
		syntaxErr *json.SyntaxError
		typeErr   *json.UnmarshalTypeError
		maxErr    *http.MaxBytesError
	)

	switch {
	case errors.As(err, &maxErr):
		return PayloadTooLarge(fmt.Sprintf("Request body must not exceed %d bytes.", maxErr.Limit))

	case errors.Is(err, io.EOF):
		return BadRequest("Request body must not be empty.")

	case errors.Is(err, io.ErrUnexpectedEOF), errors.As(err, &syntaxErr):
		return InvalidJSON("Request body contains malformed JSON.")

	case errors.As(err, &typeErr):
		if typeErr.Field == "" {
			return InvalidJSON("Request body must be a JSON object.")
		}
		return Validation([]FieldError{{
			Field:   typeErr.Field,
			Message: "must be of type " + jsonTypeName(typeErr.Type),
		}})

	case strings.HasPrefix(err.Error(), "json: unknown field "):
		field := strings.Trim(strings.TrimPrefix(err.Error(), "json: unknown field "), `"`)
		return Validation([]FieldError{{
			Field:   field,
			Message: "is not a recognized field",
		}})

	default:
		return InvalidJSON("Request body could not be parsed.")
	}
}

// jsonTypeName describes a Go type using JSON vocabulary for error messages.
func jsonTypeName(t reflect.Type) string {
	switch t.Kind() {
	case reflect.String:
		return "string"
	case reflect.Bool:
		return "boolean"
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64,
		reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64,
		reflect.Float32, reflect.Float64:
		return "number"
	case reflect.Slice, reflect.Array:
		return "array"
	case reflect.Struct, reflect.Map:
		return "object"
	default:
		return "a valid value"
	}
}
