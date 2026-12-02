package server

import (
	"context"
	"net/http"
	"time"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
)

// readinessTimeout bounds how long all readiness checks may take together.
const readinessTimeout = 3 * time.Second

// ReadinessCheck verifies one dependency the API needs before it can serve
// traffic, for example the database. Check must respect ctx cancellation.
type ReadinessCheck struct {
	Name  string
	Check func(ctx context.Context) error
}

// readyz is the readiness probe. It reports 200 when every check passes and
// 503 otherwise, so a load balancer can stop sending traffic to an instance
// whose dependencies are down. Failure details are written to the log and
// never to the response, because the endpoint is unauthenticated.
func readyz(checks []ReadinessCheck) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), readinessTimeout)
		defer cancel()

		results := make(map[string]string, len(checks))
		ready := true

		for _, check := range checks {
			if err := check.Check(ctx); err != nil {
				ready = false
				results[check.Name] = "failed"
				logger.FromContext(r.Context()).Warn("readiness check failed",
					"check", check.Name,
					"error", err,
				)
				continue
			}
			results[check.Name] = "ok"
		}

		status, label := http.StatusOK, "ready"
		if !ready {
			status, label = http.StatusServiceUnavailable, "unavailable"
		}

		response.JSON(w, status, map[string]any{
			"status": label,
			"checks": results,
		})
	}
}
