package work_orders

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

var ErrStatusTransitionValidatorRequired = errors.New("work-order status transition validator is required")

type Service struct {
	db        *gorm.DB
	validator StatusTransitionValidator
}

func NewService(db *gorm.DB, validator StatusTransitionValidator) (*Service, error) {
	if db == nil {
		return nil, database.ErrNilDatabase
	}
	if validator == nil {
		return nil, ErrStatusTransitionValidatorRequired
	}
	return &Service{db: db, validator: validator}, nil
}

func (s *Service) CreateWithAssignments(
	ctx context.Context,
	workOrder *WorkOrder,
	assignments []WorkOrderTechnician,
) error {
	return database.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		repo := NewRepository(tx)
		if err := repo.Create(ctx, workOrder); err != nil {
			return err
		}
		for i := range assignments {
			assignments[i].WorkOrderID = workOrder.ID
			if err := repo.CreateAssignment(ctx, &assignments[i]); err != nil {
				return err
			}
		}
		return nil
	})
}

func (s *Service) ChangeStatus(
	ctx context.Context,
	workOrderID uuid.UUID,
	requestedStatus string,
	changedBy *uuid.UUID,
	reason *string,
) error {
	if strings.TrimSpace(requestedStatus) == "" {
		return response.BadRequest("A work-order status is required.")
	}
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}

	err = database.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		repo := &repository{db: tx}
		current, err := repo.statusForUpdate(ctx, tenantID, workOrderID)
		if err != nil {
			return err
		}
		if err := s.validator.ValidateStatusTransition(ctx, current.Status, requestedStatus); err != nil {
			return err
		}
		return repo.updateStatusWithHistory(ctx, tenantID, workOrderID, current.Status, requestedStatus, &WorkOrderStatusHistory{
			ChangedBy:    changedBy,
			ChangeReason: reason,
		})
	})
	return repositories.MapError(err)
}
