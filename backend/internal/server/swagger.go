package server

import (
	"net/http"

	httpSwagger "github.com/swaggo/http-swagger"
)

const swaggerContentSecurityPolicy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"

func swaggerUI() http.Handler {
	return withSwaggerContentSecurityPolicy(httpSwagger.Handler(
		httpSwagger.URL("/swagger/openapi.json"),
	))
}

func withSwaggerContentSecurityPolicy(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Security-Policy", swaggerContentSecurityPolicy)
		next.ServeHTTP(w, r)
	})
}
