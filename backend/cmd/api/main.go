package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/app"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
)

func main() {
	// os.Exit does not run deferred functions, so all the work happens in
	// run and main only turns its result into an exit code.
	os.Exit(run())
}

func run() int {
	cfg, err := config.Load()
	if err != nil {
		// The structured logger needs a valid configuration, so this one
		// message goes straight to stderr.
		fmt.Fprintf(os.Stderr, "load config: %v\n", err)
		return 1
	}

	appLogger := logger.New(cfg, os.Stdout)
	slog.SetDefault(appLogger)

	// The context is cancelled on Ctrl+C or when an orchestrator such as
	// Docker sends SIGTERM.
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// After the first signal, restore default signal handling so that a
	// second Ctrl+C terminates the process immediately if shutdown hangs.
	go func() {
		<-ctx.Done()
		stop()
	}()

	application := app.New(cfg, appLogger)

	if err := application.Run(ctx); err != nil {
		appLogger.Error("application stopped with an error", "error", err)
		return 1
	}

	appLogger.Info("application stopped")
	return 0
}
