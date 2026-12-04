
GO ?= go
BINARY := bin/serviceops-api

.PHONY: run test unit integration vet static-analysis format build

# Start the API in development mode
run:
	$(GO) run ./cmd/api

# Run all Go tests
test:
	$(GO) test ./...

unit:
	$(GO) test ./...

# Apply migrations and run PostgreSQL integration tests against TEST_DATABASE_URL.
integration:
	@test -n "$$TEST_DATABASE_URL" || { echo "TEST_DATABASE_URL must point to a dedicated PostgreSQL database ending in _test" >&2; exit 1; }
	$(GO) test ./internal/database/seeds -run '^TestSeedDevelopmentIdempotent$$' -count=1 -v
	$(GO) test ./internal/repositories -run '^TestPostgresRepositoriesAndTenantIsolation$$' -count=1 -v

# Run Go static analysis
vet:
	$(GO) vet ./...

static-analysis: vet

# Format Go source in all backend packages.
format:
	$(GO) fmt ./...

# Compile the API binary
build:
	mkdir -p bin
	$(GO) build -o $(BINARY) ./cmd/api
