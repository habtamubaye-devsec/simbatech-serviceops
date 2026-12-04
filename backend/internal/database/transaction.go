package database

import (
	"context"
	"errors"

	"gorm.io/gorm"
)

var (
	ErrNilDatabase           = errors.New("transaction database is nil")
	ErrNilTransactionHandler = errors.New("transaction handler is nil")
	ErrNilTransactionContext = errors.New("transaction context is nil")
)

// WithTransaction commits when fn returns nil and rolls back when it returns an error.
// All database work in fn must use the tx argument, including repositories constructed there.
func WithTransaction(ctx context.Context, db *gorm.DB, fn func(tx *gorm.DB) error) error {
	if ctx == nil {
		return ErrNilTransactionContext
	}
	if db == nil {
		return ErrNilDatabase
	}
	if fn == nil {
		return ErrNilTransactionHandler
	}

	return db.WithContext(ctx).Transaction(fn)
}
