package locations

import (
	"context"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"gorm.io/gorm"
)

type Service struct {
	db *gorm.DB
}

func NewService(db *gorm.DB) *Service {
	return &Service{db: db}
}

func (s *Service) CreateCustomerWithLocation(
	ctx context.Context,
	customer *customers.Customer,
	location *CustomerLocation,
) error {
	return database.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		if err := customers.NewRepository(tx).Create(ctx, customer); err != nil {
			return err
		}
		location.CustomerID = customer.ID
		return NewRepository(tx).Create(ctx, location)
	})
}
