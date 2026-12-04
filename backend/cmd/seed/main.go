package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"strings"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database/seeds"
)

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run() (err error) {
	cfg, err := config.Load()
	if err != nil {
		return fmt.Errorf("load development configuration: %w", err)
	}
	if cfg.AppEnv != config.EnvDevelopment {
		return errors.New("development seed command requires APP_ENV=development")
	}
	if strings.Contains(strings.ToLower(cfg.Database.Name), "prod") {
		return errors.New("refusing to seed a database whose name contains prod")
	}

	data := seeds.DefaultDevelopmentData()
	if manifestPath := strings.TrimSpace(os.Getenv("DEV_SEED_CONFIG")); manifestPath != "" {
		data, err = readManifest(manifestPath)
		if err != nil {
			return err
		}
	}

	db, err := database.NewPostgres(cfg.Database)
	if err != nil {
		return fmt.Errorf("connect to development database: %w", err)
	}
	sqlDB, err := db.DB()
	if err != nil {
		return fmt.Errorf("get development database connection: %w", err)
	}
	defer func() {
		if closeErr := sqlDB.Close(); closeErr != nil {
			err = errors.Join(err, fmt.Errorf("close development database: %w", closeErr))
		}
	}()

	if err := seeds.SeedDevelopment(context.Background(), db, data); err != nil {
		return fmt.Errorf("seed development database: %w", err)
	}
	fmt.Println("Development seed data applied.")
	return nil
}

func readManifest(filename string) (seeds.DevelopmentData, error) {
	file, err := os.Open(filename)
	if err != nil {
		return seeds.DevelopmentData{}, fmt.Errorf("open development seed manifest: %w", err)
	}
	defer file.Close()

	var data seeds.DevelopmentData
	decoder := json.NewDecoder(file)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&data); err != nil {
		return seeds.DevelopmentData{}, fmt.Errorf("decode development seed manifest: %w", err)
	}
	var trailing any
	if err := decoder.Decode(&trailing); !errors.Is(err, io.EOF) {
		return seeds.DevelopmentData{}, errors.New("development seed manifest must contain exactly one JSON object")
	}
	return data, nil
}
