package app

import (
	"context"
	"errors"
	"io"
	"net"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/server"
)

func testConfig() config.Config {
	return config.Config{
		AppEnv: config.EnvTest,
		Server: config.ServerConfig{
			ReadHeaderTimeout: 5 * time.Second,
			ReadTimeout:       5 * time.Second,
			WriteTimeout:      5 * time.Second,
			IdleTimeout:       5 * time.Second,
			ShutdownTimeout:   3 * time.Second,
			MaxBodyBytes:      1 << 20,
		},
		CORS: config.CORSConfig{AllowedOrigins: []string{"http://localhost:3000"}},
		Log:  config.LogConfig{Level: "info", Format: config.LogFormatJSON},
	}
}

func newTestApp(opts ...Option) *App {
	cfg := testConfig()
	return New(cfg, logger.New(cfg, io.Discard), opts...)
}

func newListener(t *testing.T) net.Listener {
	t.Helper()

	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("listen: %v", err)
	}
	return listener
}

func testClient() *http.Client {
	return &http.Client{
		Timeout:   5 * time.Second,
		Transport: &http.Transport{DisableKeepAlives: true},
	}
}

// startServing runs Serve in the background and returns a channel that
// receives its result.
func startServing(ctx context.Context, application *App, listener net.Listener) <-chan error {
	done := make(chan error, 1)
	go func() { done <- application.Serve(ctx, listener) }()
	return done
}

func waitFor(t *testing.T, done <-chan error, what string) error {
	t.Helper()

	select {
	case err := <-done:
		return err
	case <-time.After(5 * time.Second):
		t.Fatalf("timed out waiting for %s", what)
		return nil
	}
}

// testModule registers arbitrary routes, standing in for a real module.
type testModule struct {
	register func(api *server.Router)
}

func (m testModule) Name() string { return "test" }

func (m testModule) RegisterRoutes(api *server.Router) { m.register(api) }

func TestServeAnswersRequestsAndStopsOnCancel(t *testing.T) {
	listener := newListener(t)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	done := startServing(ctx, newTestApp(), listener)
	base := "http://" + listener.Addr().String()

	resp, err := testClient().Get(base + "/healthz")
	if err != nil {
		t.Fatalf("GET /healthz: %v", err)
	}
	_ = resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want %d", resp.StatusCode, http.StatusOK)
	}

	cancel()
	if err := waitFor(t, done, "Serve to return"); err != nil {
		t.Fatalf("Serve() error = %v, want nil after a clean shutdown", err)
	}

	if _, err := testClient().Get(base + "/healthz"); err == nil {
		t.Fatal("the server still accepts connections after shutdown")
	}
}

func TestShutdownWaitsForInFlightRequests(t *testing.T) {
	started := make(chan struct{})
	release := make(chan struct{})

	slow := testModule{register: func(api *server.Router) {
		api.Get("/slow", func(w http.ResponseWriter, _ *http.Request) {
			close(started)
			<-release
			response.OK(w, map[string]string{"finished": "yes"})
		})
	}}

	listener := newListener(t)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	done := startServing(ctx, newTestApp(WithModules(slow)), listener)

	statusCh := make(chan int, 1)
	go func() {
		resp, err := testClient().Get("http://" + listener.Addr().String() + "/api/v1/slow")
		if err != nil {
			statusCh <- -1
			return
		}
		_ = resp.Body.Close()
		statusCh <- resp.StatusCode
	}()

	<-started
	cancel()

	select {
	case err := <-done:
		t.Fatalf("Serve returned (%v) while a request was still running", err)
	case <-time.After(200 * time.Millisecond):
	}

	close(release)

	if got := <-statusCh; got != http.StatusOK {
		t.Fatalf("in-flight request status = %d, want %d", got, http.StatusOK)
	}
	if err := waitFor(t, done, "Serve to return"); err != nil {
		t.Fatalf("Serve() error = %v, want nil", err)
	}
}

func TestCleanupsRunInReverseOrderAfterShutdown(t *testing.T) {
	var order []string

	application := newTestApp()
	application.OnShutdown("first", func(context.Context) error {
		order = append(order, "first")
		return nil
	})
	application.OnShutdown("second", func(context.Context) error {
		order = append(order, "second")
		return nil
	})

	ctx, cancel := context.WithCancel(context.Background())
	done := startServing(ctx, application, newListener(t))

	cancel()
	if err := waitFor(t, done, "Serve to return"); err != nil {
		t.Fatalf("Serve() error = %v", err)
	}

	if strings.Join(order, ",") != "second,first" {
		t.Fatalf("cleanup order = %v, want [second first]", order)
	}
}

func TestFailingCleanupDoesNotSkipOthersAndIsReported(t *testing.T) {
	var ranLast bool

	application := newTestApp()
	application.OnShutdown("last-to-run", func(context.Context) error {
		ranLast = true
		return nil
	})
	application.OnShutdown("broken", func(context.Context) error {
		return errors.New("close failed")
	})

	ctx, cancel := context.WithCancel(context.Background())
	done := startServing(ctx, application, newListener(t))

	cancel()
	err := waitFor(t, done, "Serve to return")

	if err == nil || !strings.Contains(err.Error(), "cleanup broken") {
		t.Fatalf("Serve() error = %v, want it to report the failed cleanup", err)
	}
	if !ranLast {
		t.Fatal("a failing cleanup prevented the remaining ones from running")
	}
}

func TestServeReportsUnexpectedServerFailureAndStillCleansUp(t *testing.T) {
	var cleaned bool

	application := newTestApp()
	application.OnShutdown("resource", func(context.Context) error {
		cleaned = true
		return nil
	})

	listener := newListener(t)
	_ = listener.Close() // the server cannot accept connections on a closed listener

	done := startServing(context.Background(), application, listener)

	err := waitFor(t, done, "Serve to return")
	if err == nil || !strings.Contains(err.Error(), "stopped unexpectedly") {
		t.Fatalf("Serve() error = %v, want an unexpected-stop error", err)
	}
	if !cleaned {
		t.Fatal("cleanups must run even when the server fails")
	}
}

func TestRunFailsWhenPortIsAlreadyInUse(t *testing.T) {
	occupier, err := net.Listen("tcp", ":0")
	if err != nil {
		t.Fatalf("listen: %v", err)
	}
	defer occupier.Close()

	cfg := testConfig()
	cfg.Port = occupier.Addr().(*net.TCPAddr).Port
	application := New(cfg, logger.New(cfg, io.Discard))

	err = application.Run(context.Background())
	if err == nil || !strings.Contains(err.Error(), "listen on") {
		t.Fatalf("Run() error = %v, want a listen error", err)
	}
}

func TestOptionsAreWiredIntoTheServer(t *testing.T) {
	module := testModule{register: func(api *server.Router) {
		api.Get("/ping", func(w http.ResponseWriter, _ *http.Request) {
			response.OK(w, map[string]string{"pong": "yes"})
		})
	}}
	failing := server.ReadinessCheck{
		Name:  "database",
		Check: func(context.Context) error { return errors.New("down") },
	}

	listener := newListener(t)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	done := startServing(ctx, newTestApp(WithModules(module), WithReadinessChecks(failing)), listener)
	base := "http://" + listener.Addr().String()

	resp, err := testClient().Get(base + "/api/v1/ping")
	if err != nil {
		t.Fatalf("GET /api/v1/ping: %v", err)
	}
	_ = resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("module route status = %d, want %d", resp.StatusCode, http.StatusOK)
	}

	resp, err = testClient().Get(base + "/readyz")
	if err != nil {
		t.Fatalf("GET /readyz: %v", err)
	}
	_ = resp.Body.Close()
	if resp.StatusCode != http.StatusServiceUnavailable {
		t.Fatalf("/readyz status = %d, want %d with a failing check", resp.StatusCode, http.StatusServiceUnavailable)
	}

	cancel()
	waitFor(t, done, "Serve to return")
}
