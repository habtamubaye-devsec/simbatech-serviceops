package service_requests

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/assets"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/locations"
	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
)

type ServiceRequest struct {
	ID                uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID          uuid.UUID  `gorm:"type:uuid;not null"`
	RequestNumber     string     `gorm:"type:varchar(60);not null"`
	CustomerID        uuid.UUID  `gorm:"type:uuid;not null"`
	LocationID        *uuid.UUID `gorm:"type:uuid"`
	AssetID           *uuid.UUID `gorm:"type:uuid"`
	ServiceCategoryID *uuid.UUID `gorm:"type:uuid"`
	Subject           string     `gorm:"type:varchar(180);not null"`
	Description       string     `gorm:"type:text;not null"`
	Priority          string     `gorm:"type:varchar(30);not null"`
	Status            string     `gorm:"type:varchar(30);not null"`
	RequestedAt       time.Time  `gorm:"not null"`
	CreatedAt         time.Time  `gorm:"not null"`
	UpdatedAt         time.Time  `gorm:"not null"`

	Tenant          tenant.Tenant                       `gorm:"foreignKey:TenantID;references:ID"`
	Customer        customers.Customer                  `gorm:"foreignKey:TenantID,CustomerID;references:TenantID,ID"`
	Location        *locations.CustomerLocation         `gorm:"foreignKey:TenantID,CustomerID,LocationID;references:TenantID,CustomerID,ID"`
	Asset           *assets.Asset                       `gorm:"foreignKey:TenantID,CustomerID,AssetID;references:TenantID,CustomerID,ID"`
	ServiceCategory *organizationconfig.ServiceCategory `gorm:"foreignKey:TenantID,ServiceCategoryID;references:TenantID,ID"`
}
