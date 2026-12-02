package logger

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"strings"
	"testing"
	"time"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
)

func testConfig(level, format string) config.Config {
	return config.Config{
		AppEnv: config.EnvTest,
		Log:    config.LogConfig{Level: level, Format: format},
	}
}

func decode(t *testing.T, buf *bytes.Buffer) map[string]any {
	t.Helper()

	var entry map[string]any
	if err := json.Unmarshal(buf.Bytes(), &entry); err != nil {
		t.Fatalf("log output is not valid JSON: %v\n%s", err, buf.String())
	}
	return entry
}

func TestNewJSONIncludesServiceAndEnvironment(t *testing.T) {
	var buf bytes.Buffer
	log := New(testConfig("info", config.LogFormatJSON), &buf)

	log.Info("hello", "request_id", "abc-123")

	entry := decode(t, &buf)
	if entry["msg"] != "hello" || entry["level"] != "INFO" {
		t.Fatalf("entry = %v", entry)
	}
	if entry["service"] != ServiceName {
		t.Fatalf("service = %v, want %q", entry["service"], ServiceName)
	}
	if entry["env"] != config.EnvTest {
		t.Fatalf("env = %v, want %q", entry["env"], config.EnvTest)
	}
	if entry["request_id"] != "abc-123" {
		t.Fatalf("request_id = %v", entry["request_id"])
	}
}

func TestNewTextFormat(t *testing.T) {
	var buf bytes.Buffer
	log := New(testConfig("info", config.LogFormatText), &buf)

	log.Info("hello")

	out := buf.String()
	for _, want := range []string{"level=INFO", "msg=hello", "service=" + ServiceName, "env=test"} {
		if !strings.Contains(out, want) {
			t.Fatalf("output %q does not contain %q", out, want)
		}
	}
}

func TestNewRespectsLogLevel(t *testing.T) {
	var buf bytes.Buffer
	log := New(testConfig("warn", config.LogFormatJSON), &buf)

	log.Info("should be dropped")
	if buf.Len() != 0 {
		t.Fatalf("info entry was written at warn level: %s", buf.String())
	}

	log.Warn("should be kept")
	if !strings.Contains(buf.String(), "should be kept") {
		t.Fatalf("warn entry missing: %q", buf.String())
	}
}

func TestParseLevel(t *testing.T) {
	tests := map[string]slog.Level{
		"debug":   slog.LevelDebug,
		"info":    slog.LevelInfo,
		"warn":    slog.LevelWarn,
		"error":   slog.LevelError,
		" ERROR ": slog.LevelError,
		"":        slog.LevelInfo,
		"unknown": slog.LevelInfo,
	}

	for input, want := range tests {
		if got := parseLevel(input); got != want {
			t.Errorf("parseLevel(%q) = %v, want %v", input, got, want)
		}
	}
}

func TestSensitiveValuesAreRedacted(t *testing.T) {
	var buf bytes.Buffer
	log := New(testConfig("info", config.LogFormatJSON), &buf)

	log.Info("login",
		"email", "user@example.com",
		"password", "hunter2",
		"Authorization", "Bearer abc",
		"refresh_token", "xyz",
		slog.Group("req", slog.String("api_key", "k-123"), slog.String("path", "/x")),
	)

	entry := decode(t, &buf)
	for _, key := range []string{"password", "Authorization", "refresh_token"} {
		if entry[key] != redacted {
			t.Errorf("%s = %v, want %q", key, entry[key], redacted)
		}
	}
	if entry["email"] != "user@example.com" {
		t.Errorf("email = %v, want it left untouched", entry["email"])
	}

	req, ok := entry["req"].(map[string]any)
	if !ok {
		t.Fatalf("req group missing: %v", entry)
	}
	if req["api_key"] != redacted || req["path"] != "/x" {
		t.Errorf("req = %v", req)
	}

	for _, secret := range []string{"hunter2", "Bearer abc", "xyz", "k-123"} {
		if strings.Contains(buf.String(), secret) {
			t.Errorf("secret %q leaked into log output: %s", secret, buf.String())
		}
	}
}

func TestTimestampsAreUTC(t *testing.T) {
	var buf bytes.Buffer
	handler := New(testConfig("info", config.LogFormatJSON), &buf).Handler()

	eat := time.FixedZone("EAT", 3*60*60)
	record := slog.NewRecord(time.Date(2026, 12, 1, 12, 0, 0, 0, eat), slog.LevelInfo, "timestamp check", 0)
	if err := handler.Handle(context.Background(), record); err != nil {
		t.Fatalf("Handle() error = %v", err)
	}

	entry := decode(t, &buf)
	if entry["time"] != "2026-12-01T09:00:00Z" {
		t.Fatalf("time = %v, want 2026-12-01T09:00:00Z", entry["time"])
	}
}

func TestContextRoundTrip(t *testing.T) {
	var buf bytes.Buffer
	log := New(testConfig("info", config.LogFormatJSON), &buf).With("request_id", "req-1")

	ctx := WithContext(context.Background(), log)
	FromContext(ctx).Info("from context")

	entry := decode(t, &buf)
	if entry["request_id"] != "req-1" {
		t.Fatalf("request_id = %v, want req-1", entry["request_id"])
	}
}

func TestFromContextFallsBackToDefault(t *testing.T) {
	if FromContext(context.Background()) == nil {
		t.Fatal("FromContext() returned nil without a stored logger")
	}
}
