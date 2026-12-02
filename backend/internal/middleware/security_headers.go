package middleware

import "net/http"

// SecurityHeaders adds defensive headers to every response.
//
// The API only serves JSON (and, later, downloads), so the content security
// policy blocks everything. A handler that must serve something else, such
// as an inline PDF, can override a header because handlers run after this
// middleware has set its defaults.
//
// Cache-Control: no-store keeps tenant data out of shared and browser
// caches. Enable HSTS only when the API is reached over HTTPS, otherwise
// browsers would remember a rule they cannot follow.
func SecurityHeaders(enableHSTS bool) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			headers := w.Header()
			headers.Set("X-Content-Type-Options", "nosniff")
			headers.Set("X-Frame-Options", "DENY")
			headers.Set("Referrer-Policy", "no-referrer")
			headers.Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
			headers.Set("Cache-Control", "no-store")

			if enableHSTS {
				headers.Set("Strict-Transport-Security", "max-age=31536000")
			}

			next.ServeHTTP(w, r)
		})
	}
}
