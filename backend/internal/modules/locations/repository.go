package locations

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *CustomerLocation) error
	GetByID(context.Context, uuid.UUID) (*CustomerLocation, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[CustomerLocation], error)
	ListByCustomer(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[CustomerLocation], error)
	Update(context.Context, uuid.UUID, *CustomerLocation) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, location *CustomerLocation) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	location.TenantID = tenantID
	if location.ID == uuid.Nil {
		location.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, location)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*CustomerLocation, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var location CustomerLocation
	if err := query.Where("id = ?", id).First(&location).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &location, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[CustomerLocation], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[CustomerLocation]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"customer_id": "customer_id",
		"city":        "city",
	})
	if err != nil {
		return repositories.PageResult[CustomerLocation]{}, err
	}
	return repositories.FindPage[CustomerLocation](query.Model(&CustomerLocation{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
		"city":       "city",
	}, "created_at")
}

func (r *repository) ListByCustomer(
	ctx context.Context,
	customerID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[CustomerLocation], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[CustomerLocation]{}, err
	}
	query = query.Where("customer_id = ?", customerID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"city": "city",
	})
	if err != nil {
		return repositories.PageResult[CustomerLocation]{}, err
	}
	return repositories.FindPage[CustomerLocation](query.Model(&CustomerLocation{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
	}, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, location *CustomerLocation) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&CustomerLocation{}).
		Where("id = ?", id).
		Select("CustomerID", "Name", "Address", "City", "Latitude", "Longitude", "ContactPerson", "ContactPhone").
		Updates(location)
	return repositories.NotFoundIfNoRows(result)
}
