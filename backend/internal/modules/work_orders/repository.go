package work_orders

import (
	"context"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type Repository interface {
	Create(context.Context, *WorkOrder) error
	GetByID(context.Context, uuid.UUID) (*WorkOrder, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[WorkOrder], error)
	ListByCustomer(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[WorkOrder], error)
	ListByTechnician(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[WorkOrder], error)
	Update(context.Context, uuid.UUID, *WorkOrder) error
	CreateAssignment(context.Context, *WorkOrderTechnician) error
	GetAssignmentByID(context.Context, uuid.UUID) (*WorkOrderTechnician, error)
	ListAssignmentsByWorkOrder(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[WorkOrderTechnician], error)
	ListAssignmentsByTechnician(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[WorkOrderTechnician], error)
	UpdateAssignment(context.Context, uuid.UUID, *WorkOrderTechnician) error
	CreateHistory(context.Context, *WorkOrderStatusHistory) error
	ListHistory(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[WorkOrderStatusHistory], error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, workOrder *WorkOrder) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	workOrder.TenantID = tenantID
	if workOrder.ID == uuid.Nil {
		workOrder.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, workOrder)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*WorkOrder, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var workOrder WorkOrder
	if err := query.Where("id = ?", id).First(&workOrder).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &workOrder, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkOrder], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[WorkOrder]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"customer_id":     "customer_id",
		"status":          "status",
		"priority":        "priority",
		"work_order_type": "work_order_type",
	})
	if err != nil {
		return repositories.PageResult[WorkOrder]{}, err
	}
	return repositories.FindPage[WorkOrder](query.Model(&WorkOrder{}), pagination, workOrderSortFields, "created_at")
}

func (r *repository) ListByCustomer(
	ctx context.Context,
	customerID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkOrder], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[WorkOrder]{}, err
	}
	query = query.Where("customer_id = ?", customerID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status":   "status",
		"priority": "priority",
	})
	if err != nil {
		return repositories.PageResult[WorkOrder]{}, err
	}
	return repositories.FindPage[WorkOrder](query.Model(&WorkOrder{}), pagination, workOrderSortFields, "created_at")
}

func (r *repository) ListByTechnician(
	ctx context.Context,
	technicianID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkOrder], error) {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return repositories.PageResult[WorkOrder]{}, err
	}
	query := r.db.WithContext(ctx).
		Model(&WorkOrder{}).
		Joins("JOIN work_order_technicians AS assignments ON assignments.work_order_id = work_orders.id AND assignments.tenant_id = work_orders.tenant_id").
		Where("work_orders.tenant_id = ? AND assignments.tenant_id = ? AND assignments.technician_id = ?", tenantID, tenantID, technicianID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status":   "work_orders.status",
		"priority": "work_orders.priority",
	})
	if err != nil {
		return repositories.PageResult[WorkOrder]{}, err
	}
	return repositories.FindPage[WorkOrder](query, pagination, workOrderTechnicianSortFields, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, workOrder *WorkOrder) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&WorkOrder{}).
		Where("id = ?", id).
		Select(
			"WorkOrderNumber", "ServiceRequestID", "CustomerID", "LocationID", "AssetID",
			"ServiceCategoryID", "AssignedTeamID", "WorkOrderType", "ProblemDescription",
			"WorkInstructions", "Priority", "ScheduledAt", "ScheduledEndAt",
			"EstimatedDurationMinutes", "ActualDurationMinutes", "RequiredSkills",
			"RequiredTools", "RequiredMaterials", "InternalNotes", "CustomerVisibleNotes",
			"CompletionDate",
		).
		Updates(workOrder)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) statusForUpdate(
	ctx context.Context,
	tenantID uuid.UUID,
	id uuid.UUID,
) (*WorkOrder, error) {
	var workOrder WorkOrder
	err := r.db.WithContext(ctx).
		Model(&WorkOrder{}).
		Clauses(clause.Locking{Strength: "UPDATE"}).
		Select("Status").
		Where("tenant_id = ? AND id = ?", tenantID, id).
		First(&workOrder).Error
	if err != nil {
		return nil, err
	}
	return &workOrder, nil
}

func (r *repository) updateStatusWithHistory(
	ctx context.Context,
	tenantID uuid.UUID,
	id uuid.UUID,
	previousStatus string,
	newStatus string,
	history *WorkOrderStatusHistory,
) error {
	if strings.TrimSpace(newStatus) == "" {
		return response.BadRequest("A work-order status is required.")
	}
	result := r.db.WithContext(ctx).
		Model(&WorkOrder{}).
		Where("tenant_id = ? AND id = ? AND status = ?", tenantID, id, previousStatus).
		Update("status", newStatus)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}

	history.TenantID = tenantID
	history.WorkOrderID = id
	history.PreviousStatus = &previousStatus
	history.NewStatus = newStatus
	if history.ID == uuid.Nil {
		history.ID = uuid.New()
	}
	if history.ChangedAt.IsZero() {
		history.ChangedAt = time.Now().UTC()
	}
	return r.db.WithContext(ctx).Omit(clause.Associations).Create(history).Error
}

func (r *repository) CreateAssignment(ctx context.Context, assignment *WorkOrderTechnician) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	assignment.TenantID = tenantID
	if assignment.ID == uuid.Nil {
		assignment.ID = uuid.New()
	}
	if assignment.AssignedAt.IsZero() {
		assignment.AssignedAt = time.Now().UTC()
	}
	return repositories.Insert(ctx, r.db, assignment)
}

func (r *repository) GetAssignmentByID(ctx context.Context, id uuid.UUID) (*WorkOrderTechnician, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var assignment WorkOrderTechnician
	if err := query.Where("id = ?", id).First(&assignment).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &assignment, nil
}

func (r *repository) ListAssignmentsByWorkOrder(
	ctx context.Context,
	workOrderID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkOrderTechnician], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[WorkOrderTechnician]{}, err
	}
	query = query.Where("work_order_id = ?", workOrderID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status": "assignment_status",
	})
	if err != nil {
		return repositories.PageResult[WorkOrderTechnician]{}, err
	}
	return repositories.FindPage[WorkOrderTechnician](query.Model(&WorkOrderTechnician{}), pagination, assignmentSortFields, "assigned_at")
}

func (r *repository) ListAssignmentsByTechnician(
	ctx context.Context,
	technicianID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkOrderTechnician], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[WorkOrderTechnician]{}, err
	}
	query = query.Where("technician_id = ?", technicianID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status": "assignment_status",
	})
	if err != nil {
		return repositories.PageResult[WorkOrderTechnician]{}, err
	}
	return repositories.FindPage[WorkOrderTechnician](query.Model(&WorkOrderTechnician{}), pagination, assignmentSortFields, "assigned_at")
}

func (r *repository) UpdateAssignment(ctx context.Context, id uuid.UUID, assignment *WorkOrderTechnician) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&WorkOrderTechnician{}).
		Where("id = ?", id).
		Select("WorkOrderID", "TechnicianID", "AssignmentStatus", "AssignedAt", "AcceptedAt", "CompletedAt").
		Updates(assignment)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) CreateHistory(ctx context.Context, history *WorkOrderStatusHistory) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	history.TenantID = tenantID
	if history.ID == uuid.Nil {
		history.ID = uuid.New()
	}
	if history.ChangedAt.IsZero() {
		history.ChangedAt = time.Now().UTC()
	}
	return repositories.Insert(ctx, r.db, history)
}

func (r *repository) ListHistory(
	ctx context.Context,
	workOrderID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkOrderStatusHistory], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[WorkOrderStatusHistory]{}, err
	}
	query = query.Where("work_order_id = ?", workOrderID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"new_status": "new_status",
	})
	if err != nil {
		return repositories.PageResult[WorkOrderStatusHistory]{}, err
	}
	return repositories.FindPage[WorkOrderStatusHistory](query.Model(&WorkOrderStatusHistory{}), pagination, map[string]string{
		"changed_at": "changed_at",
	}, "changed_at")
}

var workOrderSortFields = map[string]string{
	"created_at":        "created_at",
	"scheduled_at":      "scheduled_at",
	"priority":          "priority",
	"status":            "status",
	"work_order_number": "work_order_number",
}

var assignmentSortFields = map[string]string{
	"assigned_at": "assigned_at",
	"created_at":  "created_at",
	"status":      "assignment_status",
}

var workOrderTechnicianSortFields = map[string]string{
	"created_at":        "work_orders.created_at",
	"scheduled_at":      "work_orders.scheduled_at",
	"priority":          "work_orders.priority",
	"status":            "work_orders.status",
	"work_order_number": "work_orders.work_order_number",
}
