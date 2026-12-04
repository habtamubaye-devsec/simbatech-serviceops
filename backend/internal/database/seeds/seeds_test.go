package seeds

import (
	"context"
	"errors"
	"fmt"
	"os"
	"testing"

	"github.com/google/uuid"
	dbtests "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database/tests"
	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/rbac"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/skills"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func TestSeedDevelopmentRejectsInvalidAssociations(t *testing.T) {
	err := SeedDevelopment(context.Background(), nil, DevelopmentData{
		RolePermissions: []RolePermissionGrant{{RoleName: "unknown", PermissionCode: "unknown.read"}},
	})
	if err == nil {
		t.Fatal("seed accepted a role-permission grant without definitions")
	}
}

func TestSeedDevelopmentIdempotent(t *testing.T) {
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated PostgreSQL test database")
	}
	if err := dbtests.ValidateTestDatabaseURL(dsn); err != nil {
		t.Fatalf("unsafe test database configuration: %v", err)
	}
	if err := dbtests.ApplyMigrations(dsn); err != nil {
		t.Fatalf("apply SQL migrations: %v", err)
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{TranslateError: true})
	if err != nil {
		t.Fatalf("open PostgreSQL test database: %v", err)
	}
	sqlDB, err := db.DB()
	if err != nil {
		t.Fatalf("get SQL database: %v", err)
	}
	t.Cleanup(func() {
		if err := sqlDB.Close(); err != nil {
			t.Errorf("close PostgreSQL test database: %v", err)
		}
	})
	if err := sqlDB.PingContext(context.Background()); err != nil {
		t.Fatalf("ping PostgreSQL test database: %v", err)
	}

	tx := db.Begin()
	if tx.Error != nil {
		t.Fatalf("begin seed test transaction: %v", tx.Error)
	}
	t.Cleanup(func() {
		if err := tx.Rollback().Error; err != nil && !errors.Is(err, gorm.ErrInvalidTransaction) {
			t.Errorf("roll back seed test transaction: %v", err)
		}
	})

	permissionCode := fmt.Sprintf("integration:%s.read", uuid.NewString())
	data := DevelopmentData{
		TenantID:   uuid.New(),
		TenantName: "Seed integration test tenant",
		User: &DevelopmentUser{
			FullName:     "Seed test user",
			Email:        fmt.Sprintf("%s@example.test", uuid.NewString()),
			PasswordHash: "precomputed-test-hash",
		},
		Roles:       []RoleDefinition{{Name: "Integration test role"}},
		Permissions: []PermissionDefinition{{Code: permissionCode}},
		RolePermissions: []RolePermissionGrant{{
			RoleName:       "Integration test role",
			PermissionCode: permissionCode,
		}},
		ServiceCategories: []string{"Integration category"},
		Skills:            []string{"Integration skill"},
	}
	for range 2 {
		if err := SeedDevelopment(context.Background(), tx, data); err != nil {
			t.Fatalf("seed development data: %v", err)
		}
	}

	assertCount := func(model any, query string, args []any, want int64) {
		t.Helper()
		var count int64
		if err := tx.Model(model).Where(query, args...).Count(&count).Error; err != nil {
			t.Fatalf("count seeded records: %v", err)
		}
		if count != want {
			t.Fatalf("seeded record count = %d, want %d", count, want)
		}
	}
	assertCount(&tenant.Tenant{}, "id = ?", []any{data.TenantID}, 1)
	assertCount(&users.User{}, "tenant_id = ? AND email = ?", []any{data.TenantID, data.User.Email}, 1)
	assertCount(&rbac.Role{}, "tenant_id = ? AND name = ?", []any{data.TenantID, "Integration test role"}, 1)
	assertCount(&rbac.Permission{}, "code = ?", []any{permissionCode}, 1)
	assertCount(&rbac.RolePermission{}, "tenant_id = ?", []any{data.TenantID}, 1)
	assertCount(&organizationconfig.ServiceCategory{}, "tenant_id = ? AND name = ?", []any{data.TenantID, "Integration category"}, 1)
	assertCount(&skills.Skill{}, "tenant_id = ? AND name = ?", []any{data.TenantID, "Integration skill"}, 1)
}
