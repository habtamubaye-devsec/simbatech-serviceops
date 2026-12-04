package customers

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
)

const (
	CustomerTypeIndividual = "individual"
	CustomerTypeBusiness   = "business"
	CustomerTypeGovernment = "government"
	CustomerTypeOther      = "other"
)

type Customer struct {
	ID             uuid.UUID `gorm:"type:uuid;primaryKey"`
	TenantID       uuid.UUID `gorm:"type:uuid;not null"`
	CustomerNumber string    `gorm:"type:varchar(50);not null"`
	CustomerType   string    `gorm:"type:varchar(30);not null"`
	Name           string    `gorm:"type:varchar(180);not null"`
	Email          *string   `gorm:"type:varchar(255)"`
	Phone          *string   `gorm:"type:varchar(30)"`
	Address        *string   `gorm:"type:text"`
	Status         string    `gorm:"type:varchar(30);not null"`
	CreatedAt      time.Time `gorm:"not null"`
	UpdatedAt      time.Time `gorm:"not null"`

	Tenant tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
}
