package field_execution

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	CreateTemplate(context.Context, *InspectionTemplate) error
	GetTemplateByID(context.Context, uuid.UUID) (*InspectionTemplate, error)
	ListTemplates(context.Context, repositories.Pagination) (repositories.PageResult[InspectionTemplate], error)
	UpdateTemplate(context.Context, uuid.UUID, *InspectionTemplate) error
	CreateTemplateItem(context.Context, *InspectionTemplateItem) error
	ListTemplateItems(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[InspectionTemplateItem], error)
	CreateInspection(context.Context, *Inspection) error
	GetInspectionByID(context.Context, uuid.UUID) (*Inspection, error)
	ListInspections(context.Context, repositories.Pagination) (repositories.PageResult[Inspection], error)
	ListInspectionsByWorkOrder(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Inspection], error)
	UpdateInspection(context.Context, uuid.UUID, *Inspection) error
	CreateResponse(context.Context, *InspectionResponse) error
	ListResponses(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[InspectionResponse], error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) CreateTemplate(ctx context.Context, template *InspectionTemplate) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	template.TenantID = tenantID
	if template.ID == uuid.Nil {
		template.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, template)
}

func (r *repository) GetTemplateByID(ctx context.Context, id uuid.UUID) (*InspectionTemplate, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var template InspectionTemplate
	if err := query.Where("id = ?", id).First(&template).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &template, nil
}

func (r *repository) ListTemplates(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[InspectionTemplate], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[InspectionTemplate]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"is_active":           "is_active",
		"service_category_id": "service_category_id",
	})
	if err != nil {
		return repositories.PageResult[InspectionTemplate]{}, err
	}
	return repositories.FindPage[InspectionTemplate](query.Model(&InspectionTemplate{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
		"version":    "version",
	}, "name")
}

func (r *repository) UpdateTemplate(ctx context.Context, id uuid.UUID, template *InspectionTemplate) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&InspectionTemplate{}).Where("id = ?", id).
		Select("Name", "Description", "ServiceCategoryID", "Version", "IsActive").
		Updates(template)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) CreateTemplateItem(ctx context.Context, item *InspectionTemplateItem) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	item.TenantID = tenantID
	if item.ID == uuid.Nil {
		item.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, item)
}

func (r *repository) ListTemplateItems(
	ctx context.Context,
	templateID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[InspectionTemplateItem], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[InspectionTemplateItem]{}, err
	}
	query = query.Where("template_id = ?", templateID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"response_type": "response_type",
		"is_required":   "is_required",
	})
	if err != nil {
		return repositories.PageResult[InspectionTemplateItem]{}, err
	}
	return repositories.FindPage[InspectionTemplateItem](query.Model(&InspectionTemplateItem{}), pagination, map[string]string{
		"display_order": "display_order",
		"created_at":    "created_at",
	}, "display_order")
}

func (r *repository) CreateInspection(ctx context.Context, inspection *Inspection) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	inspection.TenantID = tenantID
	if inspection.ID == uuid.Nil {
		inspection.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, inspection)
}

func (r *repository) GetInspectionByID(ctx context.Context, id uuid.UUID) (*Inspection, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var inspection Inspection
	if err := query.Where("id = ?", id).First(&inspection).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &inspection, nil
}

func (r *repository) ListInspections(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Inspection], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Inspection]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status":        "status",
		"work_order_id": "work_order_id",
	})
	if err != nil {
		return repositories.PageResult[Inspection]{}, err
	}
	return repositories.FindPage[Inspection](query.Model(&Inspection{}), pagination, inspectionSortFields, "created_at")
}

func (r *repository) ListInspectionsByWorkOrder(
	ctx context.Context,
	workOrderID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Inspection], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Inspection]{}, err
	}
	query = query.Where("work_order_id = ?", workOrderID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status": "status",
	})
	if err != nil {
		return repositories.PageResult[Inspection]{}, err
	}
	return repositories.FindPage[Inspection](query.Model(&Inspection{}), pagination, inspectionSortFields, "created_at")
}

func (r *repository) UpdateInspection(ctx context.Context, id uuid.UUID, inspection *Inspection) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Inspection{}).Where("id = ?", id).
		Select("WorkOrderID", "TemplateID", "TechnicianID", "InspectionNumber", "Status", "StartedAt", "CompletedAt", "GeneralNotes").
		Updates(inspection)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) CreateResponse(ctx context.Context, response *InspectionResponse) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	response.TenantID = tenantID
	if response.ID == uuid.Nil {
		response.ID = uuid.New()
	}
	if response.RespondedAt.IsZero() {
		response.RespondedAt = time.Now().UTC()
	}
	return repositories.Insert(ctx, r.db, response)
}

func (r *repository) ListResponses(
	ctx context.Context,
	inspectionID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[InspectionResponse], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[InspectionResponse]{}, err
	}
	query = query.Where("inspection_id = ?", inspectionID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"is_passed": "is_passed",
	})
	if err != nil {
		return repositories.PageResult[InspectionResponse]{}, err
	}
	return repositories.FindPage[InspectionResponse](query.Model(&InspectionResponse{}), pagination, map[string]string{
		"responded_at": "responded_at",
	}, "responded_at")
}

var inspectionSortFields = map[string]string{
	"created_at":        "created_at",
	"inspection_number": "inspection_number",
	"status":            "status",
}
