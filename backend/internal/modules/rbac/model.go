package rbac

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
)

type Role struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey"`
	TenantID    uuid.UUID `gorm:"type:uuid;not null"`
	Name        string    `gorm:"type:varchar(100);not null"`
	Description *string   `gorm:"type:text"`
	CreatedAt   time.Time `gorm:"not null"`
	UpdatedAt   time.Time `gorm:"not null"`

	Tenant          tenant.Tenant    `gorm:"foreignKey:TenantID;references:ID"`
	UserRoles       []UserRole       `gorm:"foreignKey:TenantID,RoleID;references:TenantID,ID"`
	RolePermissions []RolePermission `gorm:"foreignKey:TenantID,RoleID;references:TenantID,ID"`
}

type Permission struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey"`
	Code        string    `gorm:"type:varchar(150);not null;unique"`
	Description *string   `gorm:"type:text"`

	RolePermissions []RolePermission `gorm:"foreignKey:PermissionID;references:ID"`
}

type UserRole struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey"`
	TenantID  uuid.UUID `gorm:"type:uuid;not null"`
	UserID    uuid.UUID `gorm:"type:uuid;not null"`
	RoleID    uuid.UUID `gorm:"type:uuid;not null"`
	CreatedAt time.Time `gorm:"not null"`

	Tenant tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
	User   users.User    `gorm:"foreignKey:TenantID,UserID;references:TenantID,ID"`
	Role   Role          `gorm:"foreignKey:TenantID,RoleID;references:TenantID,ID"`
}

type RolePermission struct {
	ID           uuid.UUID `gorm:"type:uuid;primaryKey"`
	TenantID     uuid.UUID `gorm:"type:uuid;not null"`
	RoleID       uuid.UUID `gorm:"type:uuid;not null"`
	PermissionID uuid.UUID `gorm:"type:uuid;not null"`

	Tenant     tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
	Role       Role          `gorm:"foreignKey:TenantID,RoleID;references:TenantID,ID"`
	Permission Permission    `gorm:"foreignKey:PermissionID;references:ID"`
}
