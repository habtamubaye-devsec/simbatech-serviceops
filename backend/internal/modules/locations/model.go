package locations

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
)

type CustomerLocation struct {
	ID            uuid.UUID `gorm:"type:uuid;primaryKey"`
	TenantID      uuid.UUID `gorm:"type:uuid;not null"`
	CustomerID    uuid.UUID `gorm:"type:uuid;not null"`
	Name          string    `gorm:"type:varchar(150);not null"`
	Address       string    `gorm:"type:text;not null"`
	City          *string   `gorm:"type:varchar(100)"`
	Latitude      *float64  `gorm:"type:numeric(10,7)"`
	Longitude     *float64  `gorm:"type:numeric(10,7)"`
	ContactPerson *string   `gorm:"type:varchar(150)"`
	ContactPhone  *string   `gorm:"type:varchar(30)"`
	CreatedAt     time.Time `gorm:"not null"`
	UpdatedAt     time.Time `gorm:"not null"`

	Tenant   tenant.Tenant      `gorm:"foreignKey:TenantID;references:ID"`
	Customer customers.Customer `gorm:"foreignKey:TenantID,CustomerID;references:TenantID,ID"`
}
