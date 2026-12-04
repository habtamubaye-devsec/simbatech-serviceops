package service_reports

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/field_execution"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/technicians"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/work_orders"
)

type ServiceReport struct {
	ID                uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID          uuid.UUID  `gorm:"type:uuid;not null"`
	WorkOrderID       uuid.UUID  `gorm:"type:uuid;not null"`
	InspectionID      *uuid.UUID `gorm:"type:uuid"`
	ReportNumber      string     `gorm:"type:varchar(60);not null"`
	TechnicianID      uuid.UUID  `gorm:"type:uuid;not null"`
	WorkPerformed     *string    `gorm:"type:text"`
	Findings          *string    `gorm:"type:text"`
	Recommendations   *string    `gorm:"type:text"`
	CompletionSummary *string    `gorm:"type:text"`
	CustomerFeedback  *string    `gorm:"type:text"`
	ReportedAt        time.Time  `gorm:"not null"`
	CreatedAt         time.Time  `gorm:"not null"`
	UpdatedAt         time.Time  `gorm:"not null"`

	Tenant     tenant.Tenant               `gorm:"foreignKey:TenantID;references:ID"`
	WorkOrder  work_orders.WorkOrder       `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
	Inspection *field_execution.Inspection `gorm:"foreignKey:TenantID,InspectionID;references:TenantID,ID"`
	Technician technicians.Technician      `gorm:"foreignKey:TenantID,TechnicianID;references:TenantID,ID"`
}
