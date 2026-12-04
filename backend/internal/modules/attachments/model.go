package attachments

import (
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_reports"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_requests"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/work_orders"
)

type Attachment struct {
	ID               uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID         uuid.UUID  `gorm:"type:uuid;not null"`
	UploadedBy       *uuid.UUID `gorm:"type:uuid"`
	WorkOrderID      *uuid.UUID `gorm:"type:uuid"`
	ServiceRequestID *uuid.UUID `gorm:"type:uuid"`
	ServiceReportID  *uuid.UUID `gorm:"type:uuid"`
	StorageProvider  string     `gorm:"type:varchar(30);not null;default:cloudinary"`
	PublicID         string     `gorm:"type:text;not null"`
	SecureURL        string     `gorm:"type:text;not null"`
	OriginalFilename *string    `gorm:"type:varchar(255)"`
	ResourceType     *string    `gorm:"type:varchar(30)"`
	Format           *string    `gorm:"type:varchar(20)"`
	FileSizeBytes    *int64
	CreatedAt        time.Time `gorm:"not null"`

	Tenant         tenant.Tenant                    `gorm:"foreignKey:TenantID;references:ID"`
	UploadedByUser *users.User                      `gorm:"foreignKey:TenantID,UploadedBy;references:TenantID,ID"`
	WorkOrder      *work_orders.WorkOrder           `gorm:"foreignKey:TenantID,WorkOrderID;references:TenantID,ID"`
	ServiceRequest *service_requests.ServiceRequest `gorm:"foreignKey:TenantID,ServiceRequestID;references:TenantID,ID"`
	ServiceReport  *service_reports.ServiceReport   `gorm:"foreignKey:TenantID,ServiceReportID;references:TenantID,ID"`
}
