// Package app assembles the application: it builds the HTTP server from the
// configuration, runs it, and shuts it down cleanly.
package app

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"slices"
	"time"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/server"
)

// Option customizes the application built by New.
type Option func(*options)

type options struct {
	modules []server.Module
	checks  []server.ReadinessCheck
}

// WithModules registers business modules whose routes are mounted under
// /api/v1.
func WithModules(modules ...server.Module) Option {
	return func(o *options) { o.modules = append(o.modules, modules...) }
}

// WithReadinessChecks adds dependency checks reported by /readyz.
func WithReadinessChecks(checks ...server.ReadinessCheck) Option {
	return func(o *options) { o.checks = append(o.checks, checks...) }
}

type cleanup struct {
	name string
	fn   func(context.Context) error
}

// App owns the HTTP server and everything that must be released when the
// process stops.
type App struct {
	cfg      config.Config
	logger   *slog.Logger
	server   *http.Server
	cleanups []cleanup
}

// New builds the application. It does not open any network ports; call Run
// or Serve for that.
func New(cfg config.Config, logger *slog.Logger, opts ...Option) *App {
	var o options
	for _, opt := range opts {
		opt(&o)
	}

	handler := server.New(server.Dependencies{
		Config:          cfg,
		Logger:          logger,
		Modules:         o.modules,
		ReadinessChecks: o.checks,
	})

	return &App{
		cfg:    cfg,
		logger: logger,
		server: &http.Server{
			Addr:              fmt.Sprintf(":%d", cfg.Port),
			Handler:           handler,
			ReadHeaderTimeout: cfg.Server.ReadHeaderTimeout,
			ReadTimeout:       cfg.Server.ReadTimeout,
			WriteTimeout:      cfg.Server.WriteTimeout,
			IdleTimeout:       cfg.Server.IdleTimeout,

			// Errors raised inside net/http itself go through the structured logger.
			ErrorLog: slog.NewLogLogger(logger.Handler(), slog.LevelError),
		},
	}
}

// OnShutdown registers a cleanup step, such as closing the database pool.
// Steps run after the HTTP server has stopped, in reverse registration
// order, so a resource registered earlier outlives the ones that depend on
// it. Call it before Run; it is not safe for concurrent use.
func (a *App) OnShutdown(name string, fn func(context.Context) error) {
	a.cleanups = append(a.cleanups, cleanup{name: name, fn: fn})
}

// Run listens on the configured port and serves until ctx is cancelled
// (typically by SIGINT or SIGTERM), then shuts down gracefully. It returns
// nil after a clean shutdown.
func (a *App) Run(ctx context.Context) error {
	listener, err := net.Listen("tcp", a.server.Addr)
	if err != nil {
		return fmt.Errorf("listen on %s: %w", a.server.Addr, err)
	}

	return a.Serve(ctx, listener)
}

// Serve is like Run but uses an existing listener, which lets tests pick a
// free port.
func (a *App) Serve(ctx context.Context, listener net.Listener) error {
	serveErr := make(chan error, 1)

	go func() {
		a.logger.Info("starting API",
			"addr", listener.Addr().String(),
			"env", a.cfg.AppEnv,
		)

		err := a.server.Serve(listener)
		if errors.Is(err, http.ErrServerClosed) {
			err = nil
		}
		serveErr <- err
	}()

	var runErr error

	select {
	case err := <-serveErr:
		// The server stopped by itself, which is always a failure.
		runErr = fmt.Errorf("http server stopped unexpectedly: %w", err)

	case <-ctx.Done():
		a.logger.Info("shutdown signal received, draining connections",
			"timeout", a.cfg.Server.ShutdownTimeout.String(),
		)

		shutdownCtx, cancel := context.WithTimeout(context.Background(), a.cfg.Server.ShutdownTimeout)
		defer cancel()

		if err := a.server.Shutdown(shutdownCtx); err != nil {
			a.logger.Error("graceful shutdown timed out, closing remaining connections", "error", err)
			_ = a.server.Close()
			runErr = fmt.Errorf("shutdown http server: %w", err)
		}

		// Serve returns as soon as Shutdown or Close is called.
		<-serveErr
	}

	return errors.Join(runErr, a.runCleanups())
}

// runCleanups runs the registered cleanup steps in reverse order. Every step
// runs even if an earlier one fails, and each gets its own deadline so one
// stuck step cannot block the rest.
func (a *App) runCleanups() error {
	var errs []error

	for _, step := range slices.Backward(a.cleanups) {
		ctx, cancel := context.WithTimeout(context.Background(), cleanupTimeout(a.cfg))
		err := step.fn(ctx)
		cancel()

		if err != nil {
			a.logger.Error("cleanup failed", "step", step.name, "error", err)
			errs = append(errs, fmt.Errorf("cleanup %s: %w", step.name, err))
			continue
		}
		a.logger.Info("cleanup finished", "step", step.name)
	}

	return errors.Join(errs...)
}

func cleanupTimeout(cfg config.Config) time.Duration {
	return cfg.Server.ShutdownTimeout
}
