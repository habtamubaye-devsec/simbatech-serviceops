package skills

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *Skill) error
	GetByID(context.Context, uuid.UUID) (*Skill, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[Skill], error)
	Update(context.Context, uuid.UUID, *Skill) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, skill *Skill) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	skill.TenantID = tenantID
	if skill.ID == uuid.Nil {
		skill.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, skill)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*Skill, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var skill Skill
	if err := query.Where("id = ?", id).First(&skill).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &skill, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Skill], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Skill]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"is_active": "is_active",
	})
	if err != nil {
		return repositories.PageResult[Skill]{}, err
	}
	return repositories.FindPage[Skill](query.Model(&Skill{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
	}, "name")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, skill *Skill) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Skill{}).
		Where("id = ?", id).
		Select("Name", "Description", "IsActive").
		Updates(skill)
	return repositories.NotFoundIfNoRows(result)
}
