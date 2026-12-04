package tenant

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var ErrTenantNotFound = errors.New("tenant not found")

type Repository interface {
	Create(ctx context.Context, tenant *Tenant) error
	FindByID(ctx context.Context, id uuid.UUID) (*Tenant, error)
	List(ctx context.Context) ([]Tenant, error)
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
	tenant *Tenant,
) error {
	return r.db.WithContext(ctx).
		Create(tenant).
		Error
}

func (r *repository) FindByID(
	ctx context.Context,
	id uuid.UUID,
) (*Tenant, error) {
	var tenant Tenant

	err := r.db.WithContext(ctx).
		Where("id = ?", id).
		First(&tenant).
		Error

	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, ErrTenantNotFound
	}

	if err != nil {
		return nil, err
	}

	return &tenant, nil
}

func (r *repository) List(
	ctx context.Context,
) ([]Tenant, error) {
	var tenants []Tenant

	err := r.db.WithContext(ctx).
		Order("created_at DESC").
		Find(&tenants).
		Error

	return tenants, err
}
