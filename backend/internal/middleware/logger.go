package middleware

import (
	"log/slog"
	"net"
	"net/http"
	"time"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
)

const maxUserAgentLength = 256

// RequestLogger writes one structured log entry per request after it has
// been handled. The level follows the outcome: 5xx is an error, 4xx a
// warning, and the rest info. Successful health probes are logged at debug
// level so orchestrator checks do not flood the logs.
//
// Only the URL path is logged, never the query string, because query
// strings can carry tokens. The client address is the TCP peer address; it
// does not trust X-Forwarded-For, which clients can forge. It will be the
// reverse proxy's address in production until trusted proxies are
// configured.
func RequestLogger() Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			start := time.Now()
			recorder := newStatusRecorder(w)

			next.ServeHTTP(recorder, r)

			level := slog.LevelInfo
			switch {
			case recorder.status >= http.StatusInternalServerError:
				level = slog.LevelError
			case recorder.status >= http.StatusBadRequest:
				level = slog.LevelWarn
			case isProbe(r.URL.Path):
				level = slog.LevelDebug
			}

			attrs := []any{
				"method", r.Method,
				"path", r.URL.Path,
				"status", recorder.status,
				"bytes", recorder.bytes,
				"duration_ms", float64(time.Since(start).Microseconds()) / 1000,
				"remote_ip", clientIP(r),
				"user_agent", truncate(r.UserAgent(), maxUserAgentLength),
			}

			// r.Pattern is filled in by the router (for example
			// "GET /api/v1/customers/{id}") and is empty for unmatched paths.
			if r.Pattern != "" {
				attrs = append(attrs, "route", r.Pattern)
			}

			logger.FromContext(r.Context()).Log(r.Context(), level, "http request", attrs...)
		})
	}
}

func isProbe(path string) bool {
	return path == "/healthz" || path == "/readyz"
}

func clientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func truncate(s string, max int) string {
	runes := []rune(s)
	if len(runes) <= max {
		return s
	}
	return string(runes[:max])
}
