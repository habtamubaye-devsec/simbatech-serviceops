package middleware

import (
	"fmt"
	"net/http"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

// BodyLimit caps the size of request bodies at maxBytes.
//
// A request that declares a larger Content-Length is rejected immediately
// with 413 and its body is never read. For other requests, such as chunked
// uploads with no declared length, the body is wrapped so reading past the
// limit fails with *http.MaxBytesError, which response.DecodeJSON turns
// into the same 413 response.
//
// File upload routes added in a later phase will need a larger limit than
// the default JSON one.
func BodyLimit(maxBytes int64) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.ContentLength > maxBytes {
				response.Error(w, r, response.PayloadTooLarge(
					fmt.Sprintf("Request body must not exceed %d bytes.", maxBytes)))
				return
			}

			r.Body = http.MaxBytesReader(w, r.Body, maxBytes)
			next.ServeHTTP(w, r)
		})
	}
}
