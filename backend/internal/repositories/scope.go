package repositories

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/tenancy"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

func TenantID(ctx context.Context) (uuid.UUID, error) {
	tenantID, ok := tenancy.TenantID(ctx)
	if !ok {
		return uuid.Nil, response.Unauthorized("Authenticated tenant context is required.")
	}
	return tenantID, nil
}

func TenantQuery(ctx context.Context, db *gorm.DB) (*gorm.DB, uuid.UUID, error) {
	tenantID, err := TenantID(ctx)
	if err != nil {
		return nil, uuid.Nil, err
	}
	return db.WithContext(ctx).Where("tenant_id = ?", tenantID), tenantID, nil
}

func Insert(ctx context.Context, db *gorm.DB, value any) error {
	return MapError(db.WithContext(ctx).Omit(clause.Associations).Create(value).Error)
}

func NotFoundIfNoRows(result *gorm.DB) error {
	if result.Error != nil {
		return MapError(result.Error)
	}
	if result.RowsAffected == 0 {
		return response.NotFound("")
	}
	return nil
}
