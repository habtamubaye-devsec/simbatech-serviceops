
GO ?= go
BINARY := bin/serviceops-api

.PHONY: run test vet build

# Start the API in development mode
run:
	$(GO) run ./cmd/api

# Run all Go tests
test:
	$(GO) test ./...

# Run Go static analysis
vet:
	$(GO) vet ./...

# Compile the API binary
build:
	mkdir -p bin
	$(GO) build -o $(BINARY) ./cmd/api
