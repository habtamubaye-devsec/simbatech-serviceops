package audit

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
)

type AuditLog struct {
	ID          uuid.UUID        `gorm:"type:uuid;primaryKey"`
	TenantID    uuid.UUID        `gorm:"type:uuid;not null"`
	ActorUserID *uuid.UUID       `gorm:"type:uuid"`
	Action      string           `gorm:"type:varchar(100);not null"`
	EntityType  string           `gorm:"type:varchar(100);not null"`
	EntityID    *uuid.UUID       `gorm:"type:uuid"`
	Description *string          `gorm:"type:text"`
	OldValues   *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	NewValues   *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	IPAddress   *string          `gorm:"type:inet"`
	UserAgent   *string          `gorm:"type:text"`
	RequestID   *string          `gorm:"type:varchar(100)"`
	CreatedAt   time.Time        `gorm:"not null"`

	Tenant    tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
	ActorUser *users.User   `gorm:"foreignKey:TenantID,ActorUserID;references:TenantID,ID"`
}
