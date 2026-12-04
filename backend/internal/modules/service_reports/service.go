package service_reports

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/work_orders"
	"gorm.io/gorm"
)

type Service struct {
	db        *gorm.DB
	validator work_orders.StatusTransitionValidator
}

func NewService(db *gorm.DB, validator work_orders.StatusTransitionValidator) (*Service, error) {
	if db == nil {
		return nil, database.ErrNilDatabase
	}
	if validator == nil {
		return nil, work_orders.ErrStatusTransitionValidatorRequired
	}
	return &Service{db: db, validator: validator}, nil
}

func (s *Service) SubmitWithStatusChange(
	ctx context.Context,
	report *ServiceReport,
	requestedStatus string,
	changedBy *uuid.UUID,
	reason *string,
) error {
	return database.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		if err := NewRepository(tx).Create(ctx, report); err != nil {
			return err
		}
		workOrderService, err := work_orders.NewService(tx, s.validator)
		if err != nil {
			return err
		}
		return workOrderService.ChangeStatus(ctx, report.WorkOrderID, requestedStatus, changedBy, reason)
	})
}
