package config

import (
	"strings"
	"testing"
	"time"
)

// configKeys lists every variable Load reads, so each test starts from a
// clean environment regardless of the developer's shell.
var configKeys = []string{
	"APP_ENV", "PORT",
	"SERVER_READ_HEADER_TIMEOUT", "SERVER_READ_TIMEOUT", "SERVER_WRITE_TIMEOUT",
	"SERVER_IDLE_TIMEOUT", "SERVER_SHUTDOWN_TIMEOUT", "SERVER_MAX_BODY_BYTES",
	"CORS_ALLOWED_ORIGINS", "LOG_LEVEL", "LOG_FORMAT",
	"DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD", "DB_SSLMODE",
	"DB_MAX_OPEN_CONNS", "DB_MAX_IDLE_CONNS", "DB_CONN_MAX_LIFETIME",
}

func resetEnv(t *testing.T) {
	t.Helper()
	for _, key := range configKeys {
		t.Setenv(key, "")
	}
}

func mustLoad(t *testing.T) Config {
	t.Helper()
	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}
	return cfg
}

func mustFail(t *testing.T, wantSubstrings ...string) {
	t.Helper()
	_, err := Load()
	if err == nil {
		t.Fatalf("Load() error = nil, want error containing %v", wantSubstrings)
	}
	for _, want := range wantSubstrings {
		if !strings.Contains(err.Error(), want) {
			t.Fatalf("Load() error = %q, want it to contain %q", err.Error(), want)
		}
	}
}

func TestLoadDefaultsToPort8080(t *testing.T) {
	resetEnv(t)

	got := mustLoad(t)
	if got.Port != 8080 {
		t.Fatalf("Port = %d, want 8080", got.Port)
	}
}

func TestLoadUsesPortEnvironmentVariable(t *testing.T) {
	resetEnv(t)
	t.Setenv("PORT", "9090")

	got := mustLoad(t)
	if got.Port != 9090 {
		t.Fatalf("Port = %d, want 9090", got.Port)
	}
}

func TestLoadRejectsInvalidPort(t *testing.T) {
	resetEnv(t)
	t.Setenv("PORT", "invalid")

	mustFail(t, "invalid PORT")
}

func TestLoadRejectsOutOfRangePort(t *testing.T) {
	resetEnv(t)
	t.Setenv("PORT", "70000")

	mustFail(t, "PORT 70000 must be between 1 and 65535")
}

func TestLoadDefaults(t *testing.T) {
	resetEnv(t)

	got := mustLoad(t)

	if got.AppEnv != EnvDevelopment {
		t.Fatalf("AppEnv = %q, want %q", got.AppEnv, EnvDevelopment)
	}
	if got.Log.Level != "info" || got.Log.Format != LogFormatText {
		t.Fatalf("Log = %+v, want info/text in development", got.Log)
	}
	if got.Server.ReadHeaderTimeout != 5*time.Second || got.Server.ShutdownTimeout != 15*time.Second {
		t.Fatalf("Server timeouts = %+v", got.Server)
	}
	if got.Server.MaxBodyBytes != 1<<20 {
		t.Fatalf("MaxBodyBytes = %d, want %d", got.Server.MaxBodyBytes, 1<<20)
	}
	if len(got.CORS.AllowedOrigins) != 1 || got.CORS.AllowedOrigins[0] != "http://localhost:3000" {
		t.Fatalf("AllowedOrigins = %v", got.CORS.AllowedOrigins)
	}
	if got.Database.Host != "localhost" || got.Database.Port != 5432 || got.Database.MaxOpenConns != 20 {
		t.Fatalf("Database = %+v", got.Database)
	}
}

func TestLoadNormalizesAndTrimsValues(t *testing.T) {
	resetEnv(t)
	t.Setenv("APP_ENV", "  Staging ")
	t.Setenv("DB_MAX_OPEN_CONNS", "20 ")
	t.Setenv("CORS_ALLOWED_ORIGINS", " http://localhost:3000 , https://app.example.com ,")

	got := mustLoad(t)

	if got.AppEnv != EnvStaging {
		t.Fatalf("AppEnv = %q, want %q", got.AppEnv, EnvStaging)
	}
	if got.Database.MaxOpenConns != 20 {
		t.Fatalf("MaxOpenConns = %d, want 20", got.Database.MaxOpenConns)
	}
	if len(got.CORS.AllowedOrigins) != 2 || got.CORS.AllowedOrigins[1] != "https://app.example.com" {
		t.Fatalf("AllowedOrigins = %v", got.CORS.AllowedOrigins)
	}
}

func TestLoadRejectsInvalidAppEnv(t *testing.T) {
	resetEnv(t)
	t.Setenv("APP_ENV", "prod")

	mustFail(t, "APP_ENV")
}

func TestLoadProductionRequiresDatabasePassword(t *testing.T) {
	resetEnv(t)
	t.Setenv("APP_ENV", "production")

	mustFail(t, "DB_PASSWORD is required in production")
}

func TestLoadProductionDefaultsToJSONLogs(t *testing.T) {
	resetEnv(t)
	t.Setenv("APP_ENV", "production")
	t.Setenv("DB_PASSWORD", "a-strong-secret")

	got := mustLoad(t)
	if got.Log.Format != LogFormatJSON {
		t.Fatalf("Log.Format = %q, want %q", got.Log.Format, LogFormatJSON)
	}
	if !got.IsProduction() {
		t.Fatal("IsProduction() = false, want true")
	}
}

func TestLoadRejectsWildcardCORSOrigin(t *testing.T) {
	resetEnv(t)
	t.Setenv("CORS_ALLOWED_ORIGINS", "*")

	mustFail(t, "wildcard origins are not allowed")
}

func TestLoadRejectsCORSOriginWithTrailingSlash(t *testing.T) {
	resetEnv(t)
	t.Setenv("CORS_ALLOWED_ORIGINS", "http://localhost:3000/")

	mustFail(t, "no path or trailing slash")
}

func TestLoadRejectsIdleConnsAboveOpenConns(t *testing.T) {
	resetEnv(t)
	t.Setenv("DB_MAX_OPEN_CONNS", "5")
	t.Setenv("DB_MAX_IDLE_CONNS", "10")

	mustFail(t, "DB_MAX_IDLE_CONNS must not exceed DB_MAX_OPEN_CONNS")
}

func TestLoadRejectsInvalidDuration(t *testing.T) {
	resetEnv(t)
	t.Setenv("SERVER_READ_TIMEOUT", "fast")

	mustFail(t, "invalid SERVER_READ_TIMEOUT")
}

func TestLoadRejectsInvalidLogSettings(t *testing.T) {
	resetEnv(t)
	t.Setenv("LOG_LEVEL", "verbose")
	t.Setenv("LOG_FORMAT", "xml")

	mustFail(t, "LOG_LEVEL", "LOG_FORMAT")
}

func TestLoadReportsAllProblemsAtOnce(t *testing.T) {
	resetEnv(t)
	t.Setenv("PORT", "abc")
	t.Setenv("APP_ENV", "nope")
	t.Setenv("DB_SSLMODE", "maybe")

	mustFail(t, "invalid PORT", "APP_ENV", "DB_SSLMODE")
}
