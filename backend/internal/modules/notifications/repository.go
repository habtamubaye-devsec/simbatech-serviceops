package notifications

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *Notification) error
	GetByID(context.Context, uuid.UUID) (*Notification, error)
	ListByUser(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Notification], error)
	MarkRead(context.Context, uuid.UUID, uuid.UUID, time.Time) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, notification *Notification) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	notification.TenantID = tenantID
	if notification.ID == uuid.Nil {
		notification.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, notification)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*Notification, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var notification Notification
	if err := query.Where("id = ?", id).First(&notification).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &notification, nil
}

func (r *repository) ListByUser(
	ctx context.Context,
	userID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Notification], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Notification]{}, err
	}
	query = query.Where("user_id = ?", userID)
	for key, value := range pagination.Filters {
		if key != "unread" || (value != "true" && value != "false") {
			return repositories.PageResult[Notification]{}, response.BadRequest("The notification filter is invalid.")
		}
		if value == "true" {
			query = query.Where("read_at IS NULL")
		} else {
			query = query.Where("read_at IS NOT NULL")
		}
	}
	return repositories.FindPage[Notification](query.Model(&Notification{}), pagination, map[string]string{
		"created_at": "created_at",
		"read_at":    "read_at",
	}, "created_at")
}

func (r *repository) MarkRead(ctx context.Context, id, userID uuid.UUID, readAt time.Time) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	if readAt.IsZero() {
		readAt = time.Now().UTC()
	}
	result := query.Model(&Notification{}).
		Where("id = ? AND user_id = ?", id, userID).
		Update("read_at", readAt)
	return repositories.NotFoundIfNoRows(result)
}
