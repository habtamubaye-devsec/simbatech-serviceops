package database

import (
	"net/url"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
)

func TestBuildPostgresDSN(t *testing.T) {
	cfg := config.DatabaseConfig{
		Host:     "localhost",
		Port:     5432,
		User:     "test_user",
		Password: "p@ss:word/123",
		Name:     "serviceops",
		SSLMode:  "disable",
	}

	dsn := buildPostgresDSN(cfg)

	u, err := url.Parse(dsn)
	if err != nil {
		t.Fatalf("parse DSN: %v", err)
	}

	if u.Host != "localhost:5432" {
		t.Errorf("unexpected host: %s", u.Host)
	}

	if u.Path != "/serviceops" {
		t.Errorf("unexpected database path: %s", u.Path)
	}

	password, ok := u.User.Password()
	if !ok || password != cfg.Password {
		t.Error("password was not encoded correctly")
	}

	if u.Query().Get("TimeZone") != "UTC" {
		t.Error("expected UTC timezone")
	}

	if u.Query().Get("sslmode") != "disable" {
		t.Error("unexpected SSL mode")
	}
}
