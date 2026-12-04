package technicians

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

func (s *Service) CreateWithSkills(
	ctx context.Context,
	technician *Technician,
	skillLinks []TechnicianSkill,
) error {
	return database.WithTransaction(ctx, s.db, func(tx *gorm.DB) error {
		repo := NewRepository(tx)
		if err := repo.Create(ctx, technician); err != nil {
			return err
		}
		for i := range skillLinks {
			skillLinks[i].TechnicianID = technician.ID
			if err := repo.AddSkill(ctx, &skillLinks[i]); err != nil {
				return err
			}
		}
		return nil
	})
}
