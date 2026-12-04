package tenant

import (
	"context"
	"strings"

	"github.com/google/uuid"
)

type Service struct {
	repository Repository
}

func NewService(repository Repository) *Service {
	return &Service{
		repository: repository,
	}
}

func (s *Service) CreateTenant(
	ctx context.Context,
	name string,
) (*Tenant, error) {
	name = strings.TrimSpace(name)

	tenant := &Tenant{
		ID:     uuid.New(),
		Name:   name,
		Status: TenantStatusPending,
	}

	if err := s.repository.Create(ctx, tenant); err != nil {
		return nil, err
	}

	return tenant, nil
}

func (s *Service) GetTenant(
	ctx context.Context,
	id uuid.UUID,
) (*Tenant, error) {
	return s.repository.FindByID(ctx, id)
}

func (s *Service) ListTenants(
	ctx context.Context,
) ([]Tenant, error) {
	return s.repository.List(ctx)
}
