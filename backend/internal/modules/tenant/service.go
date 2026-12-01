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

func (s *Service) CreateOrganization(
	ctx context.Context,
	name string,
) (*Organization, error) {
	name = strings.TrimSpace(name)

	organization := &Organization{
		ID:   uuid.New(),
		Name: name,
	}

	if err := s.repository.Create(ctx, organization); err != nil {
		return nil, err
	}

	return organization, nil
}

func (s *Service) GetOrganization(
	ctx context.Context,
	id uuid.UUID,
) (*Organization, error) {
	return s.repository.FindByID(ctx, id)
}

func (s *Service) ListOrganizations(
	ctx context.Context,
) ([]Organization, error) {
	return s.repository.List(ctx)
}
