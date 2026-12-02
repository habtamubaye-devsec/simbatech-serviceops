package main

import (
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/server"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		// The structured logger needs a valid configuration, so this one
		// message goes straight to stderr.
		fmt.Fprintf(os.Stderr, "load config: %v\n", err)
		os.Exit(1)
	}

	appLogger := logger.New(cfg, os.Stdout)
	slog.SetDefault(appLogger)

	addr := fmt.Sprintf(":%d", cfg.Port)
	api := &http.Server{
		Addr: addr,
		Handler: server.New(server.Dependencies{
			Config: cfg,
			Logger: appLogger,
		}),
		ReadHeaderTimeout: cfg.Server.ReadHeaderTimeout,
		ReadTimeout:       cfg.Server.ReadTimeout,
		WriteTimeout:      cfg.Server.WriteTimeout,
		IdleTimeout:       cfg.Server.IdleTimeout,

		// Errors raised inside net/http itself go through the structured logger.
		ErrorLog: slog.NewLogLogger(appLogger.Handler(), slog.LevelError),
	}

	appLogger.Info("starting API", "addr", addr)
	if err := api.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		appLogger.Error("server stopped unexpectedly", "error", err)
		os.Exit(1)
	}
}
