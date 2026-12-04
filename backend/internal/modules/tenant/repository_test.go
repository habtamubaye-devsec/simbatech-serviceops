package tenant

import (
	"context"
	"testing"

	"github.com/google/uuid"
)

type serviceTestRepository struct {
	created *Tenant
}

func (r *serviceTestRepository) Create(_ context.Context, tenant *Tenant) error {
	r.created = tenant
	return nil
}

func (*serviceTestRepository) FindByID(context.Context, uuid.UUID) (*Tenant, error) {
	return nil, nil
}

func (*serviceTestRepository) List(context.Context) ([]Tenant, error) {
	return nil, nil
}

func TestCreateTenantSetsPendingStatus(t *testing.T) {
	repository := &serviceTestRepository{}
	service := NewService(repository)

	tenant, err := service.CreateTenant(context.Background(), "  Acme  ")
	if err != nil {
		t.Fatalf("CreateTenant() error = %v", err)
	}

	if tenant.Name != "Acme" {
		t.Errorf("Name = %q, want %q", tenant.Name, "Acme")
	}
	if tenant.Status != TenantStatusPending {
		t.Errorf("Status = %q, want %q", tenant.Status, TenantStatusPending)
	}
	if tenant.ID == uuid.Nil {
		t.Error("ID is nil, want generated UUID")
	}
	if repository.created != tenant {
		t.Error("repository did not receive created tenant")
	}
}
