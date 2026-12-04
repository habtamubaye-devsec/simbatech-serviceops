package users

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	Create(context.Context, *User) error
	GetByID(context.Context, uuid.UUID) (*User, error)
	GetByEmail(context.Context, string) (*User, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[User], error)
	Update(context.Context, uuid.UUID, *User) error
	UpdatePasswordHash(context.Context, uuid.UUID, string) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) Create(ctx context.Context, user *User) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	user.TenantID = tenantID
	if user.ID == uuid.Nil {
		user.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, user)
}

func (r *repository) GetByID(ctx context.Context, id uuid.UUID) (*User, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var user User
	if err := query.Where("id = ?", id).First(&user).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &user, nil
}

func (r *repository) GetByEmail(ctx context.Context, email string) (*User, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var user User
	if err := query.Where("email = ?", email).First(&user).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &user, nil
}

func (r *repository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[User], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[User]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{"status": "status"})
	if err != nil {
		return repositories.PageResult[User]{}, err
	}
	return repositories.FindPage[User](query.Model(&User{}), pagination, map[string]string{
		"created_at": "created_at",
		"full_name":  "full_name",
		"email":      "email",
	}, "created_at")
}

func (r *repository) Update(ctx context.Context, id uuid.UUID, user *User) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&User{}).Where("id = ?", id).
		Select("FullName", "Email", "Phone", "Status", "LastLoginAt").
		Updates(user)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) UpdatePasswordHash(ctx context.Context, id uuid.UUID, passwordHash string) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&User{}).Where("id = ?", id).Update("password_hash", passwordHash)
	return repositories.NotFoundIfNoRows(result)
}
