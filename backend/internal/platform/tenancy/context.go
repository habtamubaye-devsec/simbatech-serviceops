package tenancy

import (
	"context"

	"github.com/google/uuid"
)

type tenantIDKey struct{}

// WithTenantID must only be called after the tenant identity has been authenticated.
func WithTenantID(ctx context.Context, tenantID uuid.UUID) context.Context {
	return context.WithValue(ctx, tenantIDKey{}, tenantID)
}

func TenantID(ctx context.Context) (uuid.UUID, bool) {
	tenantID, ok := ctx.Value(tenantIDKey{}).(uuid.UUID)
	return tenantID, ok && tenantID != uuid.Nil
}
