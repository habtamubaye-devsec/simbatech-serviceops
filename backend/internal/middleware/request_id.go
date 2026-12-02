package middleware

import (
	"log/slog"
	"net/http"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/requestid"
)

const maxRequestIDLength = 64

// RequestID gives every request an identifier. A well-formed X-Request-ID
// sent by the client or a reverse proxy is kept, so one ID can follow a
// request through several systems. Anything else is replaced by a new UUID.
//
// The ID is stored in the request context, returned in the response header,
// and added to a request-scoped logger, so every log line written while
// handling the request carries it.
func RequestID(base *slog.Logger) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			id := r.Header.Get(requestid.Header)
			if !validRequestID(id) {
				id = uuid.NewString()
			}

			w.Header().Set(requestid.Header, id)

			ctx := requestid.WithContext(r.Context(), id)
			ctx = logger.WithContext(ctx, base.With("request_id", id))

			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

// validRequestID accepts short IDs made of letters, digits, '-', '_' and '.'.
// Rejecting everything else stops clients from injecting odd characters into
// logs and response headers.
func validRequestID(id string) bool {
	if id == "" || len(id) > maxRequestIDLength {
		return false
	}

	for _, c := range id {
		switch {
		case c >= 'a' && c <= 'z':
		case c >= 'A' && c <= 'Z':
		case c >= '0' && c <= '9':
		case c == '-' || c == '_' || c == '.':
		default:
			return false
		}
	}

	return true
}
