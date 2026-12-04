package field_execution

import (
	"context"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	"gorm.io/gorm"
)

type Service struct {
	db *gorm.DB
}

func NewService(db *gorm.DB) *Service {
	return &Service{db: db}
}

func (s *Service) CreateInspectionWithResponses(
	ctx context.Context,
	inspection *Inspection,
	responses []InspectionResponse,
) error {
	return database.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		repo := NewRepository(tx)
		if err := repo.CreateInspection(ctx, inspection); err != nil {
			return err
		}
		for i := range responses {
			responses[i].InspectionID = inspection.ID
			if err := repo.CreateResponse(ctx, &responses[i]); err != nil {
				return err
			}
		}
		return nil
	})
}
