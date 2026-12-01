package tenant

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var ErrOrganizationNotFound = errors.New("organization not found")

type Repository interface {
	Create(ctx context.Context, organization *Organization) error
	FindByID(ctx context.Context, id uuid.UUID) (*Organization, error)
	List(ctx context.Context) ([]Organization, error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{
		db: db,
	}
}

func (r *repository) Create(
	ctx context.Context,
	organization *Organization,
) error {
	return r.db.WithContext(ctx).
		Create(organization).
		Error
}

func (r *repository) FindByID(
	ctx context.Context,
	id uuid.UUID,
) (*Organization, error) {
	var organization Organization

	err := r.db.WithContext(ctx).
		Where("id = ?", id).
		First(&organization).
		Error

	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, ErrOrganizationNotFound
	}

	if err != nil {
		return nil, err
	}

	return &organization, nil
}

func (r *repository) List(
	ctx context.Context,
) ([]Organization, error) {
	var organizations []Organization

	err := r.db.WithContext(ctx).
		Order("created_at DESC").
		Find(&organizations).
		Error

	return organizations, err
}
