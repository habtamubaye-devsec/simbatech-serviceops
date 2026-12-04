package tests

import (
	"errors"
	"fmt"
	"net/url"
	"path/filepath"
	"runtime"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/postgres"
	_ "github.com/golang-migrate/migrate/v4/source/file"
)

func ApplyMigrations(dsn string) error {
	if err := ValidateTestDatabaseURL(dsn); err != nil {
		return err
	}

	_, currentFile, _, ok := runtime.Caller(0)
	if !ok {
		return errors.New("locate database test migration helper")
	}
	migrationsPath, err := filepath.Abs(filepath.Join(filepath.Dir(currentFile), "../../../migrations"))
	if err != nil {
		return fmt.Errorf("resolve SQL migration directory: %w", err)
	}

	sourceURL := (&url.URL{Scheme: "file", Path: filepath.ToSlash(migrationsPath)}).String()
	migrator, err := migrate.New(sourceURL, dsn)
	if err != nil {
		return fmt.Errorf("initialize PostgreSQL migrations: %w", err)
	}

	if err := migrator.Up(); err != nil && !errors.Is(err, migrate.ErrNoChange) {
		_, _ = migrator.Close()
		return fmt.Errorf("apply SQL migrations: %w", err)
	}
	sourceErr, databaseErr := migrator.Close()
	if sourceErr != nil {
		return fmt.Errorf("close SQL migration source: %w", sourceErr)
	}
	if databaseErr != nil {
		return fmt.Errorf("close PostgreSQL migration connection: %w", databaseErr)
	}
	return nil
}
