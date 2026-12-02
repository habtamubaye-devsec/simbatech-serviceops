package middleware

import (
	"net/http"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

const (
	corsAllowedMethods = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
	corsAllowedHeaders = "Authorization, Content-Type, X-Request-ID"
	corsExposedHeaders = "X-Request-ID, Content-Disposition"
	corsMaxAge         = "600"
)

// CORS lets browsers on the listed origins call the API.
//
// The configuration layer guarantees that origins are plain scheme://host
// values and that no wildcard is used. Credentials are allowed so the
// frontend can use cookie-based sessions, which is why the exact origin is
// echoed back instead of "*".
//
// Preflight requests (OPTIONS with Access-Control-Request-Method) are
// answered here, because the router would otherwise reject them with 405.
// Requests from other origins receive no CORS headers, so browsers will not
// expose the response to the calling page. CORS is a browser rule, not
// authentication; real protection comes from authentication and RBAC.
func CORS(allowedOrigins []string) Middleware {
	allowed := make(map[string]struct{}, len(allowedOrigins))
	for _, origin := range allowedOrigins {
		allowed[origin] = struct{}{}
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			origin := r.Header.Get("Origin")
			if origin == "" {
				next.ServeHTTP(w, r)
				return
			}

			// The response depends on the Origin header, so caches must key on it.
			w.Header().Add("Vary", "Origin")

			isPreflight := r.Method == http.MethodOptions &&
				r.Header.Get("Access-Control-Request-Method") != ""

			if _, ok := allowed[origin]; !ok {
				if isPreflight {
					response.Error(w, r, response.Forbidden("Origin is not allowed."))
					return
				}
				next.ServeHTTP(w, r)
				return
			}

			headers := w.Header()
			headers.Set("Access-Control-Allow-Origin", origin)
			headers.Set("Access-Control-Allow-Credentials", "true")

			if isPreflight {
				headers.Add("Vary", "Access-Control-Request-Method")
				headers.Add("Vary", "Access-Control-Request-Headers")
				headers.Set("Access-Control-Allow-Methods", corsAllowedMethods)
				headers.Set("Access-Control-Allow-Headers", corsAllowedHeaders)
				headers.Set("Access-Control-Max-Age", corsMaxAge)
				w.WriteHeader(http.StatusNoContent)
				return
			}

			headers.Set("Access-Control-Expose-Headers", corsExposedHeaders)
			next.ServeHTTP(w, r)
		})
	}
}
