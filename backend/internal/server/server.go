// Package server assembles the HTTP handler: routes, route groups,
// middleware and the infrastructure endpoints.
package server

import (
	"log/slog"
	"net/http"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/docs"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/middleware"
)

// Dependencies is everything New needs. It is built in one place (the
// application bootstrap) and passed in, so the server does not reach for
// globals and tests can supply their own values.
type Dependencies struct {
	Config config.Config
	Logger *slog.Logger

	// ReadinessChecks are run by /readyz. The database check is added in
	// Phase 6.
	ReadinessChecks []ReadinessCheck

	// Modules register their routes under /api/v1.
	Modules []Module
}

// New builds the complete HTTP handler.
//
// Infrastructure endpoints (/healthz, /readyz) live at the root so
// orchestrators can find them without knowing the API version. Everything
// else is versioned under /api/v1 (SRS section 25).
func New(deps Dependencies) http.Handler {
	log := deps.Logger
	if log == nil {
		log = slog.Default()
	}

	router := NewRouter()
	router.Get("/healthz", healthz)
	router.Get("/readyz", readyz(deps.ReadinessChecks))
	router.Handle(http.MethodGet, "/swagger/", swaggerUI())
	router.Handle(http.MethodGet, "/swagger/openapi.json",
		withSwaggerContentSecurityPolicy(
			http.StripPrefix("/swagger/", http.FileServer(http.FS(docs.Files))),
		),
	)

	api := router.Group("/api/v1")
	api.Get("/health", apiHealth)

	for _, module := range deps.Modules {
		module.RegisterRoutes(api)
		log.Debug("module routes registered", "module", module.Name())
	}

	// The first middleware is the outermost. RequestLogger sits outside
	// Recovery so it records the 500 that Recovery writes, and CORS runs
	// before routing so browser preflights are answered rather than
	// rejected with 405.
	return middleware.Chain(router,
		middleware.RequestID(log),
		middleware.RequestLogger(),
		middleware.Recovery(),
		middleware.SecurityHeaders(deps.Config.IsProduction()),
		middleware.CORS(deps.Config.CORS.AllowedOrigins),
		middleware.BodyLimit(deps.Config.Server.MaxBodyBytes),
	)
}
