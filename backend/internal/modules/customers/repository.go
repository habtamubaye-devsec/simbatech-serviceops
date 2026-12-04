package customers

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *Customer) error
	GetByID(context.Context, uuid.UUID) (*Customer, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[Customer], error)
	Update(context.Context, uuid.UUID, *Customer) error
	Delete(context.Context, uuid.UUID) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, customer *Customer) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	customer.TenantID = tenantID
	if customer.ID == uuid.Nil {
		customer.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, customer)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*Customer, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var customer Customer
	if err := query.Where("id = ?", id).First(&customer).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &customer, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Customer], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Customer]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status":        "status",
		"customer_type": "customer_type",
	})
	if err != nil {
		return repositories.PageResult[Customer]{}, err
	}
	return repositories.FindPage[Customer](query.Model(&Customer{}), pagination, map[string]string{
		"created_at":      "created_at",
		"name":            "name",
		"customer_number": "customer_number",
		"status":          "status",
	}, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, customer *Customer) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Customer{}).
		Where("id = ?", id).
		Select("CustomerNumber", "CustomerType", "Name", "Email", "Phone", "Address", "Status").
		Updates(customer)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) Delete(ctx context.Context, id uuid.UUID) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	return repositories.NotFoundIfNoRows(query.Delete(&Customer{}, "id = ?", id))
}
