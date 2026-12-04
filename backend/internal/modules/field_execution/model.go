package field_execution

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"

	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/technicians"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/work_orders"
)

type InspectionTemplate struct {
	ID                uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID          uuid.UUID  `gorm:"type:uuid;not null"`
	Name              string     `gorm:"type:varchar(180);not null"`
	Description       *string    `gorm:"type:text"`
	ServiceCategoryID *uuid.UUID `gorm:"type:uuid"`
	Version           int        `gorm:"type:integer;not null;default:1"`
	IsActive          bool       `gorm:"not null;default:true"`
	CreatedAt         time.Time  `gorm:"not null"`
	UpdatedAt         time.Time  `gorm:"not null"`

	Tenant          tenant.Tenant                       `gorm:"foreignKey:TenantID;references:ID"`
	ServiceCategory *organizationconfig.ServiceCategory `gorm:"foreignKey:TenantID,ServiceCategoryID;references:TenantID,ID"`
	Items           []InspectionTemplateItem            `gorm:"foreignKey:TenantID,TemplateID;references:TenantID,ID"`
	Inspections     []Inspection                        `gorm:"foreignKey:TenantID,TemplateID;references:TenantID,ID"`
}

type InspectionTemplateItem struct {
	ID           uuid.UUID        `gorm:"type:uuid;primaryKey"`
	TenantID     uuid.UUID        `gorm:"type:uuid;not null"`
	TemplateID   uuid.UUID        `gorm:"type:uuid;not null"`
	Question     string           `gorm:"type:text;not null"`
	ResponseType string           `gorm:"type:varchar(30);not null"`
	IsRequired   bool             `gorm:"not null;default:true"`
	DisplayOrder int              `gorm:"type:integer;not null"`
	Options      *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	CreatedAt    time.Time        `gorm:"not null"`

	Tenant    tenant.Tenant        `gorm:"foreignKey:TenantID;references:ID"`
	Template  InspectionTemplate   `gorm:"foreignKey:TenantID,TemplateID;references:TenantID,ID"`
	Responses []InspectionResponse `gorm:"foreignKey:TenantID,TemplateItemID;references:TenantID,ID"`
}

type Inspection struct {
	ID               uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID         uuid.UUID  `gorm:"type:uuid;not null"`
	WorkOrderID      uuid.UUID  `gorm:"type:uuid;not null"`
	TemplateID       *uuid.UUID `gorm:"type:uuid"`
	TechnicianID     *uuid.UUID `gorm:"type:uuid"`
	InspectionNumber string     `gorm:"type:varchar(60);not null"`
	Status           string     `gorm:"type:varchar(30);not null"`
	StartedAt        *time.Time `gorm:"type:timestamptz"`
	CompletedAt      *time.Time `gorm:"type:timestamptz"`
	GeneralNotes     *string    `gorm:"type:text"`
	CreatedAt        time.Time  `gorm:"not null"`
	UpdatedAt        time.Time  `gorm:"not null"`

	Tenant     tenant.Tenant           `gorm:"foreignKey:TenantID;references:ID"`
	WorkOrder  work_orders.WorkOrder   `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
	Template   *InspectionTemplate     `gorm:"foreignKey:TenantID,TemplateID;references:TenantID,ID"`
	Technician *technicians.Technician `gorm:"foreignKey:TenantID,TechnicianID;references:TenantID,ID"`
	Responses  []InspectionResponse    `gorm:"foreignKey:TenantID,InspectionID;references:TenantID,ID"`
}

type InspectionResponse struct {
	ID             uuid.UUID        `gorm:"type:uuid;primaryKey"`
	TenantID       uuid.UUID        `gorm:"type:uuid;not null"`
	InspectionID   uuid.UUID        `gorm:"type:uuid;not null"`
	TemplateItemID uuid.UUID        `gorm:"type:uuid;not null"`
	ResponseValue  *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	Notes          *string          `gorm:"type:text"`
	IsPassed       *bool            `gorm:"type:boolean"`
	RespondedAt    time.Time        `gorm:"not null"`

	Tenant       tenant.Tenant          `gorm:"foreignKey:TenantID;references:ID"`
	Inspection   Inspection             `gorm:"foreignKey:TenantID,InspectionID;references:TenantID,ID"`
	TemplateItem InspectionTemplateItem `gorm:"foreignKey:TenantID,TemplateItemID;references:TenantID,ID"`
}
