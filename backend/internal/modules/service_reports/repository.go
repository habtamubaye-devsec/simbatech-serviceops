package service_reports

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *ServiceReport) error
	GetByID(context.Context, uuid.UUID) (*ServiceReport, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[ServiceReport], error)
	ListByWorkOrder(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[ServiceReport], error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, report *ServiceReport) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	report.TenantID = tenantID
	if report.ID == uuid.Nil {
		report.ID = uuid.New()
	}
	if report.ReportedAt.IsZero() {
		report.ReportedAt = time.Now().UTC()
	}
	return repositories.Insert(ctx, r.db, report)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*ServiceReport, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var report ServiceReport
	if err := query.Where("id = ?", id).First(&report).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &report, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[ServiceReport], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[ServiceReport]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"work_order_id": "work_order_id",
		"technician_id": "technician_id",
	})
	if err != nil {
		return repositories.PageResult[ServiceReport]{}, err
	}
	return repositories.FindPage[ServiceReport](query.Model(&ServiceReport{}), pagination, map[string]string{
		"created_at":    "created_at",
		"reported_at":   "reported_at",
		"report_number": "report_number",
	}, "reported_at")
}

func (r *repository) ListByWorkOrder(
	ctx context.Context,
	workOrderID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[ServiceReport], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[ServiceReport]{}, err
	}
	query = query.Where("work_order_id = ?", workOrderID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"technician_id": "technician_id",
	})
	if err != nil {
		return repositories.PageResult[ServiceReport]{}, err
	}
	return repositories.FindPage[ServiceReport](query.Model(&ServiceReport{}), pagination, map[string]string{
		"created_at":    "created_at",
		"reported_at":   "reported_at",
		"report_number": "report_number",
	}, "reported_at")
}
