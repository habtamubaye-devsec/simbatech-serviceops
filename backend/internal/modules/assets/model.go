package assets

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/locations"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
)

type Asset struct {
	ID               uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID         uuid.UUID  `gorm:"type:uuid;not null"`
	CustomerID       uuid.UUID  `gorm:"type:uuid;not null"`
	LocationID       *uuid.UUID `gorm:"type:uuid"`
	AssetNumber      string     `gorm:"type:varchar(60);not null"`
	Name             string     `gorm:"type:varchar(180);not null"`
	Category         *string    `gorm:"type:varchar(100)"`
	Manufacturer     *string    `gorm:"type:varchar(120)"`
	Model            *string    `gorm:"type:varchar(120)"`
	SerialNumber     *string    `gorm:"type:varchar(120)"`
	InstallationDate *time.Time `gorm:"type:date"`
	WarrantyExpiry   *time.Time `gorm:"type:date"`
	Status           string     `gorm:"type:varchar(30);not null"`
	CreatedAt        time.Time  `gorm:"not null"`
	UpdatedAt        time.Time  `gorm:"not null"`

	Tenant   tenant.Tenant               `gorm:"foreignKey:TenantID;references:ID"`
	Customer customers.Customer          `gorm:"foreignKey:TenantID,CustomerID;references:TenantID,ID"`
	Location *locations.CustomerLocation `gorm:"foreignKey:TenantID,CustomerID,LocationID;references:TenantID,CustomerID,ID"`
}
