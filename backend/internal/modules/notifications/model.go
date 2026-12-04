package notifications

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
)

type Notification struct {
	ID               uuid.UUID        `gorm:"type:uuid;primaryKey"`
	TenantID         uuid.UUID        `gorm:"type:uuid;not null"`
	UserID           uuid.UUID        `gorm:"type:uuid;not null"`
	Title            string           `gorm:"type:varchar(180);not null"`
	Message          string           `gorm:"type:text;not null"`
	NotificationType string           `gorm:"type:varchar(50);not null"`
	ReferenceType    *string          `gorm:"type:varchar(60)"`
	ReferenceID      *uuid.UUID       `gorm:"type:uuid"`
	Payload          *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	ReadAt           *time.Time       `gorm:"type:timestamptz"`
	CreatedAt        time.Time        `gorm:"not null"`

	Tenant tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
	User   users.User    `gorm:"foreignKey:TenantID,UserID;references:TenantID,ID"`
}
