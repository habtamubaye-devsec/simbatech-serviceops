package audit

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *AuditLog) error
	GetByID(context.Context, uuid.UUID) (*AuditLog, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[AuditLog], error)
	ListByEntity(context.Context, string, uuid.UUID, repositories.Pagination) (repositories.PageResult[AuditLog], error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, entry *AuditLog) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	entry.TenantID = tenantID
	if entry.ID == uuid.Nil {
		entry.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, entry)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*AuditLog, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var entry AuditLog
	if err := query.Where("id = ?", id).First(&entry).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &entry, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[AuditLog], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[AuditLog]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"entity_type": "entity_type",
		"action":      "action",
		"actor_id":    "actor_user_id",
	})
	if err != nil {
		return repositories.PageResult[AuditLog]{}, err
	}
	return repositories.FindPage[AuditLog](query.Model(&AuditLog{}), pagination, map[string]string{
		"created_at": "created_at",
		"action":     "action",
	}, "created_at")
}

func (r *repository) ListByEntity(
	ctx context.Context,
	entityType string,
	entityID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[AuditLog], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[AuditLog]{}, err
	}
	query = query.Where("entity_type = ? AND entity_id = ?", entityType, entityID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"action":   "action",
		"actor_id": "actor_user_id",
	})
	if err != nil {
		return repositories.PageResult[AuditLog]{}, err
	}
	return repositories.FindPage[AuditLog](query.Model(&AuditLog{}), pagination, map[string]string{
		"created_at": "created_at",
	}, "created_at")
}
