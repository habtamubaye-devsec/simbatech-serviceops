package config

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

// Supported application environments.
const (
	EnvDevelopment = "development"
	EnvTest        = "test"
	EnvStaging     = "staging"
	EnvProduction  = "production"
)

// Supported log formats.
const (
	LogFormatText = "text"
	LogFormatJSON = "json"
)

// Config holds all runtime configuration for the API.
type Config struct {
	AppEnv   string
	Port     int
	Server   ServerConfig
	CORS     CORSConfig
	Log      LogConfig
	Database DatabaseConfig
}

// ServerConfig holds HTTP server limits and timeouts.
type ServerConfig struct {
	ReadHeaderTimeout time.Duration
	ReadTimeout       time.Duration
	WriteTimeout      time.Duration
	IdleTimeout       time.Duration
	ShutdownTimeout   time.Duration
	MaxBodyBytes      int64
}

// CORSConfig holds the browser origins allowed to call the API.
type CORSConfig struct {
	AllowedOrigins []string
}

// LogConfig holds logging settings.
type LogConfig struct {
	Level  string
	Format string
}

// DatabaseConfig holds PostgreSQL connection settings.
type DatabaseConfig struct {
	Host     string
	Port     int
	Name     string
	User     string
	Password string
	SSLMode  string

	MaxOpenConns    int
	MaxIdleConns    int
	ConnMaxLifetime int
}

// IsProduction reports whether the app runs in the production environment.
func (c Config) IsProduction() bool {
	return c.AppEnv == EnvProduction
}

// Load reads configuration from environment variables, validates it and
// returns every problem it finds in a single error.
func Load() (Config, error) {
	// Local development convenience.
	// In production, environment variables are provided by the platform.
	_ = godotenv.Load()

	l := &loader{}

	appEnv := strings.ToLower(l.str("APP_ENV", EnvDevelopment))

	defaultLogFormat := LogFormatJSON
	if appEnv == EnvDevelopment {
		defaultLogFormat = LogFormatText
	}

	cfg := Config{
		AppEnv: appEnv,
		Port:   l.integer("PORT", 8080),

		Server: ServerConfig{
			ReadHeaderTimeout: l.duration("SERVER_READ_HEADER_TIMEOUT", 5*time.Second),
			ReadTimeout:       l.duration("SERVER_READ_TIMEOUT", 15*time.Second),
			WriteTimeout:      l.duration("SERVER_WRITE_TIMEOUT", 30*time.Second),
			IdleTimeout:       l.duration("SERVER_IDLE_TIMEOUT", 60*time.Second),
			ShutdownTimeout:   l.duration("SERVER_SHUTDOWN_TIMEOUT", 15*time.Second),
			MaxBodyBytes:      l.integer64("SERVER_MAX_BODY_BYTES", 1<<20),
		},

		CORS: CORSConfig{
			AllowedOrigins: l.list("CORS_ALLOWED_ORIGINS", "http://localhost:3000"),
		},

		Log: LogConfig{
			Level:  strings.ToLower(l.str("LOG_LEVEL", "info")),
			Format: strings.ToLower(l.str("LOG_FORMAT", defaultLogFormat)),
		},

		Database: DatabaseConfig{
			Host:     l.str("DB_HOST", "localhost"),
			Port:     l.integer("DB_PORT", 5432),
			Name:     l.str("DB_NAME", "simbatech_serviceops"),
			User:     l.str("DB_USER", "simbatech"),
			Password: l.raw("DB_PASSWORD", ""),
			SSLMode:  l.str("DB_SSLMODE", "disable"),

			MaxOpenConns:    l.integer("DB_MAX_OPEN_CONNS", 20),
			MaxIdleConns:    l.integer("DB_MAX_IDLE_CONNS", 10),
			ConnMaxLifetime: l.integer("DB_CONN_MAX_LIFETIME", 300),
		},
	}

	errs := append(l.errs, cfg.validate()...)
	if len(errs) > 0 {
		return Config{}, fmt.Errorf("invalid configuration: %w", errors.Join(errs...))
	}

	return cfg, nil
}

// validate checks value ranges and cross-field rules.
func (c Config) validate() []error {
	var errs []error

	switch c.AppEnv {
	case EnvDevelopment, EnvTest, EnvStaging, EnvProduction:
	default:
		errs = append(errs, fmt.Errorf("APP_ENV %q must be one of development, test, staging, production", c.AppEnv))
	}

	if c.Port < 1 || c.Port > 65535 {
		errs = append(errs, fmt.Errorf("PORT %d must be between 1 and 65535", c.Port))
	}

	// Server.
	durations := []struct {
		name  string
		value time.Duration
	}{
		{"SERVER_READ_HEADER_TIMEOUT", c.Server.ReadHeaderTimeout},
		{"SERVER_READ_TIMEOUT", c.Server.ReadTimeout},
		{"SERVER_WRITE_TIMEOUT", c.Server.WriteTimeout},
		{"SERVER_IDLE_TIMEOUT", c.Server.IdleTimeout},
		{"SERVER_SHUTDOWN_TIMEOUT", c.Server.ShutdownTimeout},
	}
	for _, d := range durations {
		if d.value <= 0 {
			errs = append(errs, fmt.Errorf("%s must be greater than zero", d.name))
		}
	}
	if c.Server.MaxBodyBytes <= 0 {
		errs = append(errs, errors.New("SERVER_MAX_BODY_BYTES must be greater than zero"))
	}

	// CORS.
	if len(c.CORS.AllowedOrigins) == 0 {
		errs = append(errs, errors.New("CORS_ALLOWED_ORIGINS must contain at least one origin"))
	}
	for _, origin := range c.CORS.AllowedOrigins {
		if err := validateOrigin(origin); err != nil {
			errs = append(errs, fmt.Errorf("CORS_ALLOWED_ORIGINS entry %q: %w", origin, err))
		}
	}

	// Logging.
	switch c.Log.Level {
	case "debug", "info", "warn", "error":
	default:
		errs = append(errs, fmt.Errorf("LOG_LEVEL %q must be one of debug, info, warn, error", c.Log.Level))
	}
	switch c.Log.Format {
	case LogFormatText, LogFormatJSON:
	default:
		errs = append(errs, fmt.Errorf("LOG_FORMAT %q must be text or json", c.Log.Format))
	}

	// Database.
	db := c.Database
	if db.Host == "" {
		errs = append(errs, errors.New("DB_HOST must not be empty"))
	}
	if db.Name == "" {
		errs = append(errs, errors.New("DB_NAME must not be empty"))
	}
	if db.User == "" {
		errs = append(errs, errors.New("DB_USER must not be empty"))
	}
	if db.Port < 1 || db.Port > 65535 {
		errs = append(errs, fmt.Errorf("DB_PORT %d must be between 1 and 65535", db.Port))
	}
	switch db.SSLMode {
	case "disable", "allow", "prefer", "require", "verify-ca", "verify-full":
	default:
		errs = append(errs, fmt.Errorf("DB_SSLMODE %q is not a valid PostgreSQL sslmode", db.SSLMode))
	}
	if db.MaxOpenConns < 1 {
		errs = append(errs, errors.New("DB_MAX_OPEN_CONNS must be at least 1"))
	}
	if db.MaxIdleConns < 0 {
		errs = append(errs, errors.New("DB_MAX_IDLE_CONNS must not be negative"))
	}
	if db.MaxIdleConns > db.MaxOpenConns {
		errs = append(errs, errors.New("DB_MAX_IDLE_CONNS must not exceed DB_MAX_OPEN_CONNS"))
	}
	if db.ConnMaxLifetime < 1 {
		errs = append(errs, errors.New("DB_CONN_MAX_LIFETIME must be at least 1 (seconds)"))
	}
	if c.IsProduction() && db.Password == "" {
		errs = append(errs, errors.New("DB_PASSWORD is required in production"))
	}

	return errs
}

// validateOrigin accepts only plain origins such as https://app.example.com.
func validateOrigin(origin string) error {
	if origin == "*" {
		return errors.New("wildcard origins are not allowed")
	}

	u, err := url.Parse(origin)
	if err != nil {
		return err
	}
	if u.Scheme != "http" && u.Scheme != "https" {
		return errors.New("scheme must be http or https")
	}
	if u.Host == "" {
		return errors.New("host is required")
	}
	if u.Path != "" || u.RawQuery != "" || u.Fragment != "" {
		return errors.New("must be a plain origin such as https://example.com (no path or trailing slash)")
	}

	return nil
}

// loader reads environment variables and collects parsing errors so that
// Load can report every problem at once.
type loader struct {
	errs []error
}

// str returns the trimmed value of key, or fallback when unset or empty.
func (l *loader) str(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

// raw returns the value of key without trimming. It is used for secrets,
// where whitespace may be significant.
func (l *loader) raw(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

func (l *loader) integer(key string, fallback int) int {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}

	n, err := strconv.Atoi(value)
	if err != nil {
		l.errs = append(l.errs, fmt.Errorf("invalid %s: %w", key, err))
		return fallback
	}

	return n
}

func (l *loader) integer64(key string, fallback int64) int64 {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}

	n, err := strconv.ParseInt(value, 10, 64)
	if err != nil {
		l.errs = append(l.errs, fmt.Errorf("invalid %s: %w", key, err))
		return fallback
	}

	return n
}

func (l *loader) duration(key string, fallback time.Duration) time.Duration {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}

	d, err := time.ParseDuration(value)
	if err != nil {
		l.errs = append(l.errs, fmt.Errorf("invalid %s (use values like 15s or 2m): %w", key, err))
		return fallback
	}

	return d
}

// list parses a comma-separated variable, trimming spaces and skipping
// empty items. When the variable is unset, the fallback is parsed instead.
func (l *loader) list(key, fallback string) []string {
	value, ok := os.LookupEnv(key)
	if !ok || strings.TrimSpace(value) == "" {
		value = fallback
	}

	var items []string
	for _, item := range strings.Split(value, ",") {
		if item = strings.TrimSpace(item); item != "" {
			items = append(items, item)
		}
	}

	return items
}
