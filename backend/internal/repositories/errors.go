package repositories

import (
	"context"
	"errors"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"gorm.io/gorm"
)

func MapError(err error) error {
	if err == nil {
		return nil
	}

	var apiErr *response.APIError
	if errors.As(err, &apiErr) {
		return err
	}

	switch {
	case errors.Is(err, gorm.ErrRecordNotFound):
		return response.NotFound("").WithCause(err)
	case errors.Is(err, gorm.ErrDuplicatedKey):
		return response.Conflict("A record with the same unique value already exists.").WithCause(err)
	case errors.Is(err, gorm.ErrForeignKeyViolated):
		return response.Conflict("The record is referenced by another resource or has an invalid relationship.").WithCause(err)
	case errors.Is(err, context.Canceled), errors.Is(err, context.DeadlineExceeded):
		return err
	default:
		return response.Internal().WithCause(err)
	}
}
