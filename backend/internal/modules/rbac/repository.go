package rbac

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type Repository interface {
	CreateRole(context.Context, *Role) error
	GetRoleByID(context.Context, uuid.UUID) (*Role, error)
	ListRoles(context.Context, repositories.Pagination) (repositories.PageResult[Role], error)
	ListRolesByUser(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[Role], error)
	UpdateRole(context.Context, uuid.UUID, *Role) error
	AssignRole(context.Context, *UserRole) error
	RevokeRole(context.Context, uuid.UUID, uuid.UUID) error
	GrantPermission(context.Context, *RolePermission) error
	RevokePermission(context.Context, uuid.UUID, uuid.UUID) error
	ListPermissions(context.Context) ([]Permission, error)
	ListPermissionsByRole(context.Context, uuid.UUID, repositories.Pagination) (repositories.PageResult[RolePermission], error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) Repository {
	return &repository{db: db}
}

func (r *repository) CreateRole(ctx context.Context, role *Role) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	role.TenantID = tenantID
	if role.ID == uuid.Nil {
		role.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, role)
}

func (r *repository) GetRoleByID(ctx context.Context, id uuid.UUID) (*Role, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var role Role
	if err := query.Where("id = ?", id).First(&role).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &role, nil
}

func (r *repository) ListRoles(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Role], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Role]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{"name": "name"})
	if err != nil {
		return repositories.PageResult[Role]{}, err
	}
	return repositories.FindPage[Role](query.Model(&Role{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
	}, "name")
}

func (r *repository) ListRolesByUser(
	ctx context.Context,
	userID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[Role], error) {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return repositories.PageResult[Role]{}, err
	}
	query := r.db.WithContext(ctx).
		Model(&Role{}).
		Joins("JOIN user_roles ON user_roles.role_id = roles.id AND user_roles.tenant_id = roles.tenant_id").
		Where("roles.tenant_id = ? AND user_roles.tenant_id = ? AND user_roles.user_id = ?", tenantID, tenantID, userID)
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{"name": "roles.name"})
	if err != nil {
		return repositories.PageResult[Role]{}, err
	}
	return repositories.FindPage[Role](query, pagination, map[string]string{
		"created_at": "roles.created_at",
		"name":       "roles.name",
	}, "name")
}

func (r *repository) UpdateRole(ctx context.Context, id uuid.UUID, role *Role) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Role{}).Where("id = ?", id).
		Select("Name", "Description").Updates(role)
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) AssignRole(ctx context.Context, userRole *UserRole) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	userRole.TenantID = tenantID
	if userRole.ID == uuid.Nil {
		userRole.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, userRole)
}

func (r *repository) RevokeRole(ctx context.Context, userID, roleID uuid.UUID) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Where("user_id = ? AND role_id = ?", userID, roleID).Delete(&UserRole{})
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) GrantPermission(ctx context.Context, rolePermission *RolePermission) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	rolePermission.TenantID = tenantID
	if rolePermission.ID == uuid.Nil {
		rolePermission.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, rolePermission)
}

func (r *repository) RevokePermission(ctx context.Context, roleID, permissionID uuid.UUID) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Where("role_id = ? AND permission_id = ?", roleID, permissionID).
		Delete(&RolePermission{})
	return repositories.NotFoundIfNoRows(result)
}

func (r *repository) ListPermissions(ctx context.Context) ([]Permission, error) {
	if _, err := repositories.TenantID(ctx); err != nil {
		return nil, err
	}
	var permissions []Permission
	if err := r.db.WithContext(ctx).Order("code ASC").Find(&permissions).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return permissions, nil
}

func (r *repository) ListPermissionsByRole(
	ctx context.Context,
	roleID uuid.UUID,
	pagination repositories.Pagination,
) (repositories.PageResult[RolePermission], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[RolePermission]{}, err
	}
	query = query.Where("role_id = ?", roleID).Preload("Permission")
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{})
	if err != nil {
		return repositories.PageResult[RolePermission]{}, err
	}
	return repositories.FindPage[RolePermission](query.Model(&RolePermission{}), pagination, map[string]string{
		"permission_id": "permission_id",
	}, "permission_id")
}
