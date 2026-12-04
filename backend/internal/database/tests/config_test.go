package tests

import "testing"

func TestValidateTestDatabaseURL(t *testing.T) {
	tests := []struct {
		name string
		dsn  string
		ok   bool
	}{
		{
			name: "dedicated PostgreSQL test database",
			dsn:  "postgres://user:secret@localhost:5432/serviceops_test?sslmode=disable",
			ok:   true,
		},
		{
			name: "production-like database name",
			dsn:  "postgres://user:secret@localhost:5432/serviceops?sslmode=disable",
		},
		{
			name: "non-PostgreSQL database",
			dsn:  "sqlite://serviceops_test",
		},
		{
			name: "missing host",
			dsn:  "postgres:///serviceops_test",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := ValidateTestDatabaseURL(tt.dsn)
			if (err == nil) != tt.ok {
				t.Fatalf("ValidateTestDatabaseURL() error = %v, want success %t", err, tt.ok)
			}
		})
	}
}
