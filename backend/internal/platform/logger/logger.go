// Package logger builds the application's structured logger on top of the
// standard library's log/slog package.
package logger

import (
	"context"
	"io"
	"log/slog"
	"strings"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
)

// ServiceName is attached to every log entry so logs from several services
// can be told apart once they are collected centrally.
const ServiceName = "serviceops-api"

const redacted = "[REDACTED]"

// sensitiveKeyParts lists lowercase fragments of attribute names whose
// values must never be written to logs.
var sensitiveKeyParts = []string{
	"password",
	"passwd",
	"secret",
	"token",
	"authorization",
	"cookie",
	"api_key",
	"apikey",
}

// New builds a logger from the validated configuration. The text format is
// meant for local development and JSON for log collectors in other
// environments. Entries are written to w.
func New(cfg config.Config, w io.Writer) *slog.Logger {
	opts := &slog.HandlerOptions{
		Level:       parseLevel(cfg.Log.Level),
		ReplaceAttr: replaceAttr,
	}

	var handler slog.Handler
	if cfg.Log.Format == config.LogFormatJSON {
		handler = slog.NewJSONHandler(w, opts)
	} else {
		handler = slog.NewTextHandler(w, opts)
	}

	return slog.New(handler).With(
		slog.String("service", ServiceName),
		slog.String("env", cfg.AppEnv),
	)
}

// parseLevel converts a configured level name to a slog level. The value is
// already validated by the config package, so unknown input falls back to
// info instead of failing.
func parseLevel(level string) slog.Level {
	switch strings.ToLower(strings.TrimSpace(level)) {
	case "debug":
		return slog.LevelDebug
	case "warn":
		return slog.LevelWarn
	case "error":
		return slog.LevelError
	default:
		return slog.LevelInfo
	}
}

// replaceAttr normalizes timestamps to UTC and redacts sensitive values.
// It runs for every attribute, including those inside groups.
func replaceAttr(groups []string, attr slog.Attr) slog.Attr {
	if len(groups) == 0 && attr.Key == slog.TimeKey && attr.Value.Kind() == slog.KindTime {
		return slog.Time(slog.TimeKey, attr.Value.Time().UTC())
	}

	if isSensitive(attr.Key) {
		return slog.String(attr.Key, redacted)
	}

	return attr
}

func isSensitive(key string) bool {
	key = strings.ToLower(key)
	for _, part := range sensitiveKeyParts {
		if strings.Contains(key, part) {
			return true
		}
	}
	return false
}

type contextKey struct{}

// WithContext returns a copy of ctx that carries l. Middleware uses it to
// attach a request-scoped logger, for example one that already includes the
// request ID.
func WithContext(ctx context.Context, l *slog.Logger) context.Context {
	return context.WithValue(ctx, contextKey{}, l)
}

// FromContext returns the logger stored in ctx, or the default logger when
// none was stored.
func FromContext(ctx context.Context) *slog.Logger {
	if l, ok := ctx.Value(contextKey{}).(*slog.Logger); ok && l != nil {
		return l
	}
	return slog.Default()
}
