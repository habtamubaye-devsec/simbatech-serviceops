package server

import (
	"net/http"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

// healthz is the liveness probe. It answers 200 whenever the process can
// serve requests and deliberately checks nothing else, so a database
// outage does not make an orchestrator restart a healthy process. The body
// is a plain object, not the API envelope, because probes and the Phase 4
// tooling already depend on this shape.
func healthz(w http.ResponseWriter, _ *http.Request) {
	response.JSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

// apiHealth is the versioned health endpoint for API clients such as the
// frontend. It uses the standard success envelope.
func apiHealth(w http.ResponseWriter, _ *http.Request) {
	response.OK(w, map[string]string{"status": "ok"})
}
