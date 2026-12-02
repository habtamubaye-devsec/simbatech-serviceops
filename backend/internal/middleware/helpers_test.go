package middleware

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"strings"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
)

// newTestLogger returns a JSON logger at the given level plus the buffer
// that captures its output.
func newTestLogger(level string) (*slog.Logger, *bytes.Buffer) {
	var buf bytes.Buffer

	cfg := config.Config{
		AppEnv: config.EnvTest,
		Log:    config.LogConfig{Level: level, Format: config.LogFormatJSON},
	}

	return logger.New(cfg, &buf), &buf
}

// logEntries parses every JSON log line in buf.
func logEntries(t *testing.T, buf *bytes.Buffer) []map[string]any {
	t.Helper()

	var entries []map[string]any
	for _, line := range strings.Split(strings.TrimSpace(buf.String()), "\n") {
		if line == "" {
			continue
		}

		var entry map[string]any
		if err := json.Unmarshal([]byte(line), &entry); err != nil {
			t.Fatalf("log line is not valid JSON: %v\n%s", err, line)
		}
		entries = append(entries, entry)
	}

	return entries
}

// okHandler responds 200 with the body "ok".
func okHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("ok"))
	})
}
