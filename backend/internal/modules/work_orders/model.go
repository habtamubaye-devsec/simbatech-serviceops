package work_orders

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/assets"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/locations"
	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_requests"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/technicians"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
)

type WorkOrder struct {
	ID                       uuid.UUID        `gorm:"type:uuid;primaryKey"`
	TenantID                 uuid.UUID        `gorm:"type:uuid;not null"`
	WorkOrderNumber          string           `gorm:"type:varchar(60);not null"`
	ServiceRequestID         *uuid.UUID       `gorm:"type:uuid"`
	CustomerID               uuid.UUID        `gorm:"type:uuid;not null"`
	LocationID               *uuid.UUID       `gorm:"type:uuid"`
	AssetID                  *uuid.UUID       `gorm:"type:uuid"`
	ServiceCategoryID        *uuid.UUID       `gorm:"type:uuid"`
	AssignedTeamID           *uuid.UUID       `gorm:"type:uuid"`
	WorkOrderType            string           `gorm:"type:varchar(80);not null"`
	ProblemDescription       string           `gorm:"type:text;not null"`
	WorkInstructions         *string          `gorm:"type:text"`
	Priority                 string           `gorm:"type:varchar(30);not null"`
	Status                   string           `gorm:"type:varchar(30);not null"`
	ScheduledAt              *time.Time       `gorm:"type:timestamptz"`
	ScheduledEndAt           *time.Time       `gorm:"type:timestamptz"`
	EstimatedDurationMinutes *int             `gorm:"type:integer"`
	ActualDurationMinutes    *int             `gorm:"type:integer"`
	RequiredSkills           *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	RequiredTools            *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	RequiredMaterials        *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	InternalNotes            *string          `gorm:"type:text"`
	CustomerVisibleNotes     *string          `gorm:"type:text"`
	CompletionDate           *time.Time       `gorm:"type:timestamptz"`
	SLAPolicyID              *uuid.UUID       `gorm:"type:uuid"`
	CreatedAt                time.Time        `gorm:"not null"`
	UpdatedAt                time.Time        `gorm:"not null"`

	Tenant          tenant.Tenant                       `gorm:"foreignKey:TenantID;references:ID"`
	ServiceRequest  *service_requests.ServiceRequest    `gorm:"foreignKey:TenantID,ServiceRequestID;references:TenantID,ID"`
	Customer        customers.Customer                  `gorm:"foreignKey:TenantID,CustomerID;references:TenantID,ID"`
	Location        *locations.CustomerLocation         `gorm:"foreignKey:TenantID,CustomerID,LocationID;references:TenantID,CustomerID,ID"`
	Asset           *assets.Asset                       `gorm:"foreignKey:TenantID,CustomerID,AssetID;references:TenantID,CustomerID,ID"`
	ServiceCategory *organizationconfig.ServiceCategory `gorm:"foreignKey:TenantID,ServiceCategoryID;references:TenantID,ID"`
	AssignedTeam    *organizationconfig.Team            `gorm:"foreignKey:TenantID,AssignedTeamID;references:TenantID,ID"`
	Assignments     []WorkOrderTechnician               `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
	StatusHistory   []WorkOrderStatusHistory            `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
}

type WorkOrderTechnician struct {
	ID               uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID         uuid.UUID  `gorm:"type:uuid;not null"`
	WorkOrderID      uuid.UUID  `gorm:"type:uuid;not null"`
	TechnicianID     uuid.UUID  `gorm:"type:uuid;not null"`
	AssignmentStatus string     `gorm:"type:varchar(30);not null"`
	AssignedAt       time.Time  `gorm:"not null"`
	AcceptedAt       *time.Time `gorm:"type:timestamptz"`
	CompletedAt      *time.Time `gorm:"type:timestamptz"`
	CreatedAt        time.Time  `gorm:"not null"`

	Tenant     tenant.Tenant          `gorm:"foreignKey:TenantID;references:ID"`
	WorkOrder  WorkOrder              `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
	Technician technicians.Technician `gorm:"foreignKey:TenantID,TechnicianID;references:TenantID,ID"`
}

type WorkOrderStatusHistory struct {
	ID             uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID       uuid.UUID  `gorm:"type:uuid;not null"`
	WorkOrderID    uuid.UUID  `gorm:"type:uuid;not null"`
	PreviousStatus *string    `gorm:"type:varchar(30)"`
	NewStatus      string     `gorm:"type:varchar(30);not null"`
	ChangedBy      *uuid.UUID `gorm:"type:uuid"`
	ChangeReason   *string    `gorm:"type:text"`
	ChangedAt      time.Time  `gorm:"not null"`

	Tenant    tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
	WorkOrder WorkOrder     `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
	User      *users.User   `gorm:"foreignKey:TenantID,ChangedBy;references:TenantID,ID"`
}

func (WorkOrderStatusHistory) TableName() string {
	return "work_order_status_history"
}
