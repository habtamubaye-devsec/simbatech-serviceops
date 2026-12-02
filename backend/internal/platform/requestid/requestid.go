// Package requestid carries a per-request identifier through the request
// context so that logs and error responses can be correlated.
package requestid

import "context"

// Header is the HTTP header used to receive and return the request ID.
const Header = "X-Request-ID"

type contextKey struct{}

// WithContext returns a copy of ctx that carries the request ID.
func WithContext(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, contextKey{}, id)
}

// FromContext returns the request ID stored in ctx, or an empty string.
func FromContext(ctx context.Context) string {
	id, _ := ctx.Value(contextKey{}).(string)
	return id
}
