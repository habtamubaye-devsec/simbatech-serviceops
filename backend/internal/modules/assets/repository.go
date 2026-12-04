package assets

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *Asset) error
	GetByID(context.Context, uuid.UUID) (*Asset, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[Asset], error)
	ListByCustomer(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Asset], error)
	Update(context.Context, uuid.UUID, *Asset) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, asset *Asset) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	asset.TenantID = tenantID
	if asset.ID == uuid.Nil {
		asset.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, asset)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*Asset, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var asset Asset
	if err := query.Where("id = ?", id).First(&asset).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &asset, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Asset], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Asset]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"customer_id": "customer_id",
		"status":      "status",
		"category":    "category",
	})
	if err != nil {
		return repositories.PageResult[Asset]{}, err
	}
	return repositories.FindPage[Asset](query.Model(&Asset{}), pagination, map[string]string{
		"created_at":   "created_at",
		"name":         "name",
		"asset_number": "asset_number",
		"status":       "status",
	}, "created_at")
}

func (r *repository) ListByCustomer(
	ctx context.Context,
	customerID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Asset], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Asset]{}, err
	}
	query = query.Where("customer_id = ?", customerID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{
		"status":   "status",
		"category": "category",
	})
	if err != nil {
		return repositories.PageResult[Asset]{}, err
	}
	return repositories.FindPage[Asset](query.Model(&Asset{}), pagination, map[string]string{
		"created_at":   "created_at",
		"name":         "name",
		"asset_number": "asset_number",
	}, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, asset *Asset) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Asset{}).
		Where("id = ?", id).
		Select("CustomerID", "LocationID", "AssetNumber", "Name", "Category", "Manufacturer", "Model", "SerialNumber", "InstallationDate", "WarrantyExpiry", "Status").
		Updates(asset)
	return repositories.NotFoundIfNoRows(result)
}
