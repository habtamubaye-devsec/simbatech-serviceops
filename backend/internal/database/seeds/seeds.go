package seeds

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/rbac"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/skills"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const developmentTenantUUID = "11111111-1111-4111-8111-111111111111"

type DevelopmentData struct {
	TenantID          uuid.UUID              `json:"tenant_id"`
	TenantName        string                 `json:"tenant_name"`
	User              *DevelopmentUser       `json:"user,omitempty"`
	Roles             []RoleDefinition       `json:"roles,omitempty"`
	Permissions       []PermissionDefinition `json:"permissions,omitempty"`
	RolePermissions   []RolePermissionGrant  `json:"role_permissions,omitempty"`
	ServiceCategories []string               `json:"service_categories,omitempty"`
	Skills            []string               `json:"skills,omitempty"`
}

type DevelopmentUser struct {
	FullName     string `json:"full_name"`
	Email        string `json:"email"`
	PasswordHash string `json:"password_hash"`
}

type RoleDefinition struct {
	Name        string  `json:"name"`
	Description *string `json:"description,omitempty"`
}

type PermissionDefinition struct {
	Code        string  `json:"code"`
	Description *string `json:"description,omitempty"`
}

type RolePermissionGrant struct {
	RoleName       string `json:"role_name"`
	PermissionCode string `json:"permission_code"`
}

func DefaultDevelopmentData() DevelopmentData {
	return DevelopmentData{
		TenantID:          uuid.MustParse(developmentTenantUUID),
		TenantName:        "ServiceOps Development",
		ServiceCategories: []string{"General service", "Repair"},
		Skills:            []string{"General maintenance", "Equipment repair"},
	}
}

func SeedDevelopment(ctx context.Context, db *gorm.DB, data DevelopmentData) error {
	if ctx == nil {
		return database.ErrNilTransactionContext
	}
	if err := validate(data); err != nil {
		return err
	}
	if data.TenantID == uuid.Nil {
		data.TenantID = uuid.MustParse(developmentTenantUUID)
	}
	data.TenantName = strings.TrimSpace(data.TenantName)
	if data.TenantName == "" {
		data.TenantName = "ServiceOps Development"
	}

	return database.WithTransaction(ctx, db, func(tx *gorm.DB) error {
		tenantRecord := tenant.Tenant{
			ID:     data.TenantID,
			Name:   data.TenantName,
			Status: tenant.TenantStatusActive,
		}
		if err := tx.Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "id"}},
			DoNothing: true,
		}).Create(&tenantRecord).Error; err != nil {
			return fmt.Errorf("seed development tenant: %w", err)
		}

		if data.User != nil {
			userRecord := users.User{
				ID:           uuid.New(),
				TenantID:     data.TenantID,
				FullName:     strings.TrimSpace(data.User.FullName),
				Email:        strings.TrimSpace(data.User.Email),
				PasswordHash: data.User.PasswordHash,
				Status:       users.StatusActive,
			}
			if err := tx.Clauses(clause.OnConflict{
				Columns:   []clause.Column{{Name: "tenant_id"}, {Name: "email"}},
				DoNothing: true,
			}).Create(&userRecord).Error; err != nil {
				return fmt.Errorf("seed development user: %w", err)
			}
		}

		for _, name := range data.ServiceCategories {
			record := organizationconfig.ServiceCategory{
				ID:       uuid.New(),
				TenantID: data.TenantID,
				Name:     strings.TrimSpace(name),
				IsActive: true,
			}
			if err := tx.Clauses(clause.OnConflict{
				Columns:   []clause.Column{{Name: "tenant_id"}, {Name: "name"}},
				DoNothing: true,
			}).Create(&record).Error; err != nil {
				return fmt.Errorf("seed service category %q: %w", record.Name, err)
			}
		}

		for _, name := range data.Skills {
			record := skills.Skill{
				ID:       uuid.New(),
				TenantID: data.TenantID,
				Name:     strings.TrimSpace(name),
				IsActive: true,
			}
			if err := tx.Clauses(clause.OnConflict{
				Columns:   []clause.Column{{Name: "tenant_id"}, {Name: "name"}},
				DoNothing: true,
			}).Create(&record).Error; err != nil {
				return fmt.Errorf("seed skill %q: %w", record.Name, err)
			}
		}

		roleIDs := make(map[string]uuid.UUID, len(data.Roles))
		for _, definition := range data.Roles {
			name := strings.TrimSpace(definition.Name)
			record := rbac.Role{
				ID:          uuid.New(),
				TenantID:    data.TenantID,
				Name:        name,
				Description: definition.Description,
			}
			if err := tx.Clauses(clause.OnConflict{
				Columns:   []clause.Column{{Name: "tenant_id"}, {Name: "name"}},
				DoNothing: true,
			}).Create(&record).Error; err != nil {
				return fmt.Errorf("seed role %q: %w", name, err)
			}
			var stored rbac.Role
			if err := tx.Where("tenant_id = ? AND name = ?", data.TenantID, name).First(&stored).Error; err != nil {
				return fmt.Errorf("load seeded role %q: %w", name, err)
			}
			roleIDs[name] = stored.ID
		}

		permissionIDs := make(map[string]uuid.UUID, len(data.Permissions))
		for _, definition := range data.Permissions {
			code := strings.TrimSpace(definition.Code)
			record := rbac.Permission{
				ID:          uuid.New(),
				Code:        code,
				Description: definition.Description,
			}
			if err := tx.Clauses(clause.OnConflict{
				Columns:   []clause.Column{{Name: "code"}},
				DoNothing: true,
			}).Create(&record).Error; err != nil {
				return fmt.Errorf("seed permission %q: %w", code, err)
			}
			var stored rbac.Permission
			if err := tx.Where("code = ?", code).First(&stored).Error; err != nil {
				return fmt.Errorf("load seeded permission %q: %w", code, err)
			}
			permissionIDs[code] = stored.ID
		}

		for _, grant := range data.RolePermissions {
			record := rbac.RolePermission{
				ID:           uuid.New(),
				TenantID:     data.TenantID,
				RoleID:       roleIDs[strings.TrimSpace(grant.RoleName)],
				PermissionID: permissionIDs[strings.TrimSpace(grant.PermissionCode)],
			}
			if err := tx.Clauses(clause.OnConflict{
				Columns:   []clause.Column{{Name: "tenant_id"}, {Name: "role_id"}, {Name: "permission_id"}},
				DoNothing: true,
			}).Create(&record).Error; err != nil {
				return fmt.Errorf("seed role-permission grant %q/%q: %w", grant.RoleName, grant.PermissionCode, err)
			}
		}
		return nil
	})
}

func validate(data DevelopmentData) error {
	if data.User != nil {
		if strings.TrimSpace(data.User.FullName) == "" || strings.TrimSpace(data.User.Email) == "" || strings.TrimSpace(data.User.PasswordHash) == "" {
			return errors.New("development user requires full name, email, and a precomputed password hash")
		}
	}

	roleNames := make(map[string]struct{}, len(data.Roles))
	for _, role := range data.Roles {
		name := strings.TrimSpace(role.Name)
		if name == "" {
			return errors.New("development roles must have a name")
		}
		if _, exists := roleNames[name]; exists {
			return fmt.Errorf("duplicate development role %q", name)
		}
		roleNames[name] = struct{}{}
	}

	permissionCodes := make(map[string]struct{}, len(data.Permissions))
	for _, permission := range data.Permissions {
		code := strings.TrimSpace(permission.Code)
		if code == "" {
			return errors.New("development permissions must have a code")
		}
		if _, exists := permissionCodes[code]; exists {
			return fmt.Errorf("duplicate development permission %q", code)
		}
		permissionCodes[code] = struct{}{}
	}

	for _, grant := range data.RolePermissions {
		roleName := strings.TrimSpace(grant.RoleName)
		permissionCode := strings.TrimSpace(grant.PermissionCode)
		if _, exists := roleNames[roleName]; !exists {
			return fmt.Errorf("role-permission grant references undefined role %q", roleName)
		}
		if _, exists := permissionCodes[permissionCode]; !exists {
			return fmt.Errorf("role-permission grant references undefined permission %q", permissionCode)
		}
	}

	if err := uniqueNames("service category", data.ServiceCategories); err != nil {
		return err
	}
	return uniqueNames("skill", data.Skills)
}

func uniqueNames(kind string, values []string) error {
	seen := make(map[string]struct{}, len(values))
	for _, value := range values {
		name := strings.TrimSpace(value)
		if name == "" {
			return fmt.Errorf("development %s names must not be empty", kind)
		}
		if _, exists := seen[name]; exists {
			return fmt.Errorf("duplicate development %s %q", kind, name)
		}
		seen[name] = struct{}{}
	}
	return nil
}
