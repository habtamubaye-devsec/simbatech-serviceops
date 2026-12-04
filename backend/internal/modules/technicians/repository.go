package technicians

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *Technician) error
	GetByID(context.Context, uuid.UUID) (*Technician, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[Technician], error)
	Update(context.Context, uuid.UUID, *Technician) error
	AddSkill(context.Context, *TechnicianSkill) error
	ListSkills(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[TechnicianSkill], error)
	RemoveSkill(context.Context, uuid.UUID, uuid.UUID) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, technician *Technician) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	technician.TenantID = tenantID
	if technician.ID == uuid.Nil {
		technician.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, technician)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*Technician, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var technician Technician
	if err := query.Where("id = ?", id).First(&technician).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &technician, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Technician], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Technician]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"team_id":             "team_id",
		"employment_status":   "employment_status",
		"availability_status": "availability_status",
	})
	if err != nil {
		return repositories.PageResult[Technician]{}, err
	}
	return repositories.FindPage[Technician](query.Model(&Technician{}), pagination, map[string]string{
		"created_at":          "created_at",
		"full_name":           "full_name",
		"technician_number":   "technician_number",
		"availability_status": "availability_status",
	}, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, technician *Technician) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Technician{}).
		Where("id = ?", id).
		Select(
			"UserID", "TeamID", "WorkingCalendarID", "TechnicianNumber", "FullName", "Phone",
			"Email", "ProfilePhotoURL", "EmploymentStatus", "AvailabilityStatus",
			"ExperienceYears", "Certifications", "ServiceCoverageAreas",
		).
		Updates(technician)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) AddSkill(ctx context.Context, skillLink *TechnicianSkill) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	skillLink.TenantID = tenantID
	if skillLink.ID == uuid.Nil {
		skillLink.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, skillLink)
}

func (r *repository) ListSkills(
	ctx context.Context,
	technicianID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[TechnicianSkill], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[TechnicianSkill]{}, err
	}
	query = query.Where("technician_id = ?", technicianID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"proficiency_level": "proficiency_level",
		"verified":          "verified",
	})
	if err != nil {
		return repositories.PageResult[TechnicianSkill]{}, err
	}
	return repositories.FindPage[TechnicianSkill](query.Model(&TechnicianSkill{}), pagination, map[string]string{
		"created_at": "created_at",
	}, "created_at")
}

func (r *repository) RemoveSkill(ctx context.Context, technicianID, skillID uuid.UUID) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Where("technician_id = ? AND skill_id = ?", technicianID, skillID).
		Delete(&TechnicianSkill{})
	return repositories.NotFoundIfNoRows(result)
}
