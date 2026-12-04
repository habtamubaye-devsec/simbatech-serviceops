package tenant

import (
	"time"

	"github.com/google/uuid"
)

const (
	TenantStatusPending     = "pending"
	TenantStatusActive      = "active"
	TenantStatusSuspended   = "suspended"
	TenantStatusDeactivated = "deactivated"
)

type Tenant struct {
	ID                 uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name               string    `gorm:"type:varchar(150);not null"`
	RegistrationNumber *string   `gorm:"type:varchar(100)"`
	Industry           *string   `gorm:"type:varchar(100)"`
	Email              *string   `gorm:"type:varchar(255)"`
	Phone              *string   `gorm:"type:varchar(30)"`
	Address            *string   `gorm:"type:text"`
	LogoURL            *string   `gorm:"type:text"`
	Status             string    `gorm:"type:varchar(30);not null"`
	CreatedAt          time.Time `gorm:"not null"`
	UpdatedAt          time.Time `gorm:"not null"`
}
