package attachments

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *Attachment) error
	GetByID(context.Context, uuid.UUID) (*Attachment, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[Attachment], error)
	ListByWorkOrder(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Attachment], error)
	ListByServiceRequest(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Attachment], error)
	ListByServiceReport(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Attachment], error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, attachment *Attachment) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	attachment.TenantID = tenantID
	if attachment.ID == uuid.Nil {
		attachment.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, attachment)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*Attachment, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var attachment Attachment
	if err := query.Where("id = ?", id).First(&attachment).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &attachment, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Attachment], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Attachment]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"work_order_id":      "work_order_id",
		"service_request_id": "service_request_id",
		"service_report_id":  "service_report_id",
	})
	if err != nil {
		return repositories.PageResult[Attachment]{}, err
	}
	return repositories.FindPage[Attachment](query.Model(&Attachment{}), pagination, map[string]string{
		"created_at": "created_at",
		"filename":   "original_filename",
	}, "created_at")
}

func (r *repository) ListByWorkOrder(
	ctx context.Context,
	workOrderID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Attachment], error) {
	return r.listByRelation(ctx, "work_order_id", workOrderID, pagination)
}

func (r *repository) ListByServiceRequest(
	ctx context.Context,
	serviceRequestID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Attachment], error) {
	return r.listByRelation(ctx, "service_request_id", serviceRequestID, pagination)
}

func (r *repository) ListByServiceReport(
	ctx context.Context,
	serviceReportID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Attachment], error) {
	return r.listByRelation(ctx, "service_report_id", serviceReportID, pagination)
}

func (r *repository) listByRelation(
	ctx context.Context,
	column string,
	relationID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Attachment], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Attachment]{}, err
	}
	query = query.Where(column+" = ?", relationID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"resource_type": "resource_type",
		"uploaded_by":   "uploaded_by",
	})
	if err != nil {
		return repositories.PageResult[Attachment]{}, err
	}
	return repositories.FindPage[Attachment](query.Model(&Attachment{}), pagination, map[string]string{
		"created_at": "created_at",
	}, "created_at")
}
