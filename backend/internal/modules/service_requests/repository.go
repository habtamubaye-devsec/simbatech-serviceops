package service_requests

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *ServiceRequest) error
	GetByID(context.Context, uuid.UUID) (*ServiceRequest, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[ServiceRequest], error)
	ListByCustomer(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[ServiceRequest], error)
	Update(context.Context, uuid.UUID, *ServiceRequest) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, request *ServiceRequest) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	request.TenantID = tenantID
	if request.ID == uuid.Nil {
		request.ID = uuid.New()
	}
	if request.RequestedAt.IsZero() {
		request.RequestedAt = time.Now().UTC()
	}
	return repositories.Insert(ctx, r.db, request)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*ServiceRequest, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var request ServiceRequest
	if err := query.Where("id = ?", id).First(&request).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &request, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[ServiceRequest], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[ServiceRequest]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"customer_id": "customer_id",
		"status":      "status",
		"priority":    "priority",
	})
	if err != nil {
		return repositories.PageResult[ServiceRequest]{}, err
	}
	return repositories.FindPage[ServiceRequest](query.Model(&ServiceRequest{}), pagination, map[string]string{
		"created_at":   "created_at",
		"requested_at": "requested_at",
		"priority":     "priority",
		"status":       "status",
	}, "created_at")
}

func (r *repository) ListByCustomer(
	ctx context.Context,
	customerID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[ServiceRequest], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[ServiceRequest]{}, err
	}
	query = query.Where("customer_id = ?", customerID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status":   "status",
		"priority": "priority",
	})
	if err != nil {
		return repositories.PageResult[ServiceRequest]{}, err
	}
	return repositories.FindPage[ServiceRequest](query.Model(&ServiceRequest{}), pagination, map[string]string{
		"created_at":   "created_at",
		"requested_at": "requested_at",
		"priority":     "priority",
		"status":       "status",
	}, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, request *ServiceRequest) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&ServiceRequest{}).
		Where("id = ?", id).
		Select("CustomerID", "LocationID", "AssetID", "ServiceCategoryID", "Subject", "Description", "Priority", "Status").
		Updates(request)
	return repositories.NotFoundIfNoRows(result)
}
