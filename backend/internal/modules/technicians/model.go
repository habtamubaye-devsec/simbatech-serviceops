package technicians

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"

	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/skills"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
)

type Technician struct {
	ID                   uuid.UUID        `gorm:"type:uuid;primaryKey"`
	TenantID             uuid.UUID        `gorm:"type:uuid;not null"`
	UserID               *uuid.UUID       `gorm:"type:uuid"`
	TeamID               *uuid.UUID       `gorm:"type:uuid"`
	WorkingCalendarID    *uuid.UUID       `gorm:"type:uuid"`
	TechnicianNumber     string           `gorm:"type:varchar(60);not null"`
	FullName             string           `gorm:"type:varchar(180);not null"`
	Phone                *string          `gorm:"type:varchar(30)"`
	Email                *string          `gorm:"type:varchar(255)"`
	ProfilePhotoURL      *string          `gorm:"type:text"`
	EmploymentStatus     string           `gorm:"type:varchar(30);not null"`
	AvailabilityStatus   string           `gorm:"type:varchar(30);not null"`
	ExperienceYears      *int             `gorm:"type:integer"`
	Certifications       *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	ServiceCoverageAreas *json.RawMessage `gorm:"type:jsonb;serializer:json"`
	CreatedAt            time.Time        `gorm:"not null"`
	UpdatedAt            time.Time        `gorm:"not null"`

	Tenant          tenant.Tenant                       `gorm:"foreignKey:TenantID;references:ID"`
	User            *users.User                         `gorm:"foreignKey:TenantID,UserID;references:TenantID,ID"`
	Team            *organizationconfig.Team            `gorm:"foreignKey:TenantID,TeamID;references:TenantID,ID"`
	WorkingCalendar *organizationconfig.WorkingCalendar `gorm:"foreignKey:TenantID,WorkingCalendarID;references:TenantID,ID"`
	SkillLinks      []TechnicianSkill                   `gorm:"foreignKey:TenantID,TechnicianID;references:TenantID,ID"`
}

type TechnicianSkill struct {
	ID                uuid.UUID  `gorm:"type:uuid;primaryKey"`
	TenantID          uuid.UUID  `gorm:"type:uuid;not null"`
	TechnicianID      uuid.UUID  `gorm:"type:uuid;not null"`
	SkillID           uuid.UUID  `gorm:"type:uuid;not null"`
	ProficiencyLevel  *string    `gorm:"type:varchar(30)"`
	YearsOfExperience *int       `gorm:"type:integer"`
	Verified          bool       `gorm:"not null;default:false"`
	VerifiedAt        *time.Time `gorm:"type:timestamptz"`
	CreatedAt         time.Time  `gorm:"not null"`

	Tenant     tenant.Tenant `gorm:"foreignKey:TenantID;references:ID"`
	Technician Technician    `gorm:"foreignKey:TenantID,TechnicianID;references:TenantID,ID"`
	Skill      skills.Skill  `gorm:"foreignKey:TenantID,SkillID;references:TenantID,ID"`
}
