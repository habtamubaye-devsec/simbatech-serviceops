package tests

import (
	"fmt"
	"net/url"
	"path"
	"strings"
)

func ValidateTestDatabaseURL(dsn string) error {
	u, err := url.Parse(dsn)
	if err != nil {
		return fmt.Errorf("parse TEST_DATABASE_URL: %w", err)
	}
	if u.Scheme != "postgres" && u.Scheme != "postgresql" {
		return fmt.Errorf("TEST_DATABASE_URL must use the postgres or postgresql scheme")
	}
	if u.Hostname() == "" {
		return fmt.Errorf("TEST_DATABASE_URL must include a PostgreSQL host")
	}
	databaseName := strings.TrimPrefix(path.Base(u.Path), "/")
	if databaseName == "." || !strings.HasSuffix(databaseName, "_test") {
		return fmt.Errorf("TEST_DATABASE_URL database name must end in _test")
	}
	return nil
}
