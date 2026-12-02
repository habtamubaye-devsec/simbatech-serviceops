package server

import (
	"fmt"
	"net/http"
	"slices"
	"strings"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/middleware"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

// Module is implemented by every business module (customers, assets, work
// orders and so on). The server calls RegisterRoutes once at startup with
// the router group mounted at /api/v1, so a module never needs to know the
// API prefix or how the server is assembled.
type Module interface {
	// Name identifies the module in logs.
	Name() string
	// RegisterRoutes attaches the module's endpoints to api.
	RegisterRoutes(api *Router)
}

// Router is a thin layer over http.ServeMux that adds route groups with a
// shared path prefix and shared middleware, and that answers unknown routes
// and unsupported methods with the JSON error envelope instead of plain text.
//
// Routes are declared with an explicit method and a path relative to the
// group. Use an empty path for the group's own root:
//
//	customers := api.Group("/customers")
//	customers.Get("", list)          // GET /api/v1/customers
//	customers.Get("/{id}", getOne)   // GET /api/v1/customers/{id}
//
// Registration mistakes panic at startup, the same way http.ServeMux does,
// so they are found immediately and never reach production traffic.
type Router struct {
	mux    *http.ServeMux
	prefix string
	mws    []middleware.Middleware
}

// NewRouter returns an empty root router.
func NewRouter() *Router {
	return &Router{mux: http.NewServeMux()}
}

// Group returns a router whose routes share prefix and the given
// middleware. The prefix must start with '/' and must not end with '/'.
// Middleware listed first runs first; a group also keeps the middleware of
// the group it was created from, which runs before its own.
func (r *Router) Group(prefix string, mws ...middleware.Middleware) *Router {
	if !strings.HasPrefix(prefix, "/") || strings.HasSuffix(prefix, "/") {
		panic(fmt.Sprintf("server: group prefix %q must start with '/' and must not end with '/'", prefix))
	}

	return &Router{
		mux:    r.mux,
		prefix: r.prefix + prefix,
		mws:    append(slices.Clone(r.mws), mws...),
	}
}

// Handle registers h for the HTTP method and the path relative to the group.
func (r *Router) Handle(method, path string, h http.Handler) {
	if method == "" || strings.ContainsAny(method, " \t") {
		panic(fmt.Sprintf("server: invalid HTTP method %q", method))
	}
	if path != "" && !strings.HasPrefix(path, "/") {
		panic(fmt.Sprintf("server: route path %q must be empty or start with '/'", path))
	}

	full := r.prefix + path
	if full == "" {
		panic("server: a route on the root router needs a path")
	}

	r.mux.Handle(method+" "+full, middleware.Chain(h, r.mws...))
}

// Get registers a GET route. Go's ServeMux also serves HEAD for it.
func (r *Router) Get(path string, h http.HandlerFunc) { r.Handle(http.MethodGet, path, h) }

// Post registers a POST route.
func (r *Router) Post(path string, h http.HandlerFunc) { r.Handle(http.MethodPost, path, h) }

// Put registers a PUT route.
func (r *Router) Put(path string, h http.HandlerFunc) { r.Handle(http.MethodPut, path, h) }

// Patch registers a PATCH route.
func (r *Router) Patch(path string, h http.HandlerFunc) { r.Handle(http.MethodPatch, path, h) }

// Delete registers a DELETE route.
func (r *Router) Delete(path string, h http.HandlerFunc) { r.Handle(http.MethodDelete, path, h) }

// ServeHTTP dispatches the request to the matching route.
//
// Matched requests go through ServeMux.ServeHTTP so that path values such as
// r.PathValue("id") and r.Pattern are set. For unmatched requests ServeMux
// would answer with plain text, so its fallback handler is run against a
// writer that discards the output, and only its status decides which JSON
// error is written.
func (r *Router) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	handler, pattern := r.mux.Handler(req)
	if pattern != "" {
		r.mux.ServeHTTP(w, req)
		return
	}

	probe := newProbeWriter()
	handler.ServeHTTP(probe, req)

	switch probe.status {
	case http.StatusNotFound:
		response.Error(w, req, response.NotFound(""))

	case http.StatusMethodNotAllowed:
		if allow := probe.header.Get("Allow"); allow != "" {
			w.Header().Set("Allow", allow)
		}
		response.Error(w, req, response.MethodNotAllowed(""))

	default:
		// Any other fallback (for example a redirect) is passed through.
		for name, values := range probe.header {
			w.Header()[name] = values
		}
		w.WriteHeader(probe.status)
	}
}

// probeWriter records the status and headers a handler would send and drops
// the body.
type probeWriter struct {
	header http.Header
	status int
	wrote  bool
}

func newProbeWriter() *probeWriter {
	return &probeWriter{header: make(http.Header), status: http.StatusOK}
}

func (p *probeWriter) Header() http.Header { return p.header }

func (p *probeWriter) WriteHeader(code int) {
	if p.wrote {
		return
	}
	p.wrote = true
	p.status = code
}

func (p *probeWriter) Write(b []byte) (int, error) { return len(b), nil }
