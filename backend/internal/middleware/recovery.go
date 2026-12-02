package middleware

import (
	"errors"
	"fmt"
	"net/http"
	"runtime/debug"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

// Recovery converts a panic in a handler into a 500 JSON response and logs
// the panic with its stack trace. Without it, a panic would drop the
// connection and the client would see an empty reply.
//
// The panic value and stack go to the log only; the client receives the
// generic internal-error body.
func Recovery() Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			defer func() {
				recovered := recover()
				if recovered == nil {
					return
				}

				// http.ErrAbortHandler is the documented way for a handler to
				// abort a response on purpose. Let net/http deal with it.
				if err, ok := recovered.(error); ok && errors.Is(err, http.ErrAbortHandler) {
					panic(recovered)
				}

				logger.FromContext(r.Context()).Error("panic recovered",
					"panic", fmt.Sprint(recovered),
					"method", r.Method,
					"path", r.URL.Path,
					"stack", string(debug.Stack()),
				)

				// If the response already started, the status line is gone and
				// a second body would corrupt it, so just stop here.
				if headerWritten(w) {
					return
				}

				response.Error(w, r, response.Internal().WithCause(fmt.Errorf("panic: %v", recovered)))
			}()

			next.ServeHTTP(w, r)
		})
	}
}
