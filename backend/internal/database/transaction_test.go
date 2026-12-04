package database

import (
	"context"
	"testing"

	"gorm.io/gorm"
)

func TestWithTransactionValidatesInputs(t *testing.T) {
	if err := WithTransaction(nil, nil, nil); err != ErrNilTransactionContext {
		t.Fatalf("nil context error = %v, want %v", err, ErrNilTransactionContext)
	}
	if err := WithTransaction(context.Background(), nil, nil); err != ErrNilDatabase {
		t.Fatalf("nil database error = %v, want %v", err, ErrNilDatabase)
	}
	if err := WithTransaction(context.Background(), &gorm.DB{}, nil); err != ErrNilTransactionHandler {
		t.Fatalf("nil callback error = %v, want %v", err, ErrNilTransactionHandler)
	}
}
