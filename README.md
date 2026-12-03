
# Simbatech ServiceOps

Simbatech ServiceOps is a Field Service and Maintenance Management Platform.

## Project scope

Phase 1 - MVP Core Product supports the core operational activities of service
organizations, including:

- Organization management
- Authentication and authorization
- User and role management
- Customer and location management
- Equipment and asset registration
- Service request and work order management
- Technician management, assignment, and basic scheduling
- Technician work execution
- Service reports and maintenance history
- Basic notifications
- Operational dashboard and reporting
- Audit logs

## Project structure

- `backend/` - Go API
- `frontend/` - Next.js web application
- `docs/` - Project documentation
- `infrastructure/` - Infrastructure and deployment assets

## Requirements

- Go version specified in `backend/go.mod` (Go 1.27.4 or newer)
- Node.js 20.9 or newer and npm

## Local development

Start the API in one terminal:

```bash
cd backend
go run ./cmd/api
```

The API listens on `http://localhost:8080` by default. Override the port with
the `PORT` environment variable. Check that the API is running:

```bash
curl http://localhost:8080/healthz
```

Open the Swagger UI at `http://localhost:8080/swagger/`. The OpenAPI document
is available at `http://localhost:8080/swagger/openapi.json`.

Start the frontend in another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. The frontend is currently a starter page; feature
modules and persistence will be initialized as the product is built.

## Validation

```bash
cd backend && go test ./...
cd frontend && npm run lint && npm run build
```


docker exec -it serviceops-postgres psql -U simbatech -d simbatech_serviceops


go get gorm.io/gorm
go get gorm.io/driver/postgres

go get github.com/golang-migrate/migrate/v4
go get github.com/google/uuid
go get github.com/joho/godotenv

go get golang.org/x/crypto
go get github.com/golang-jwt/jwt/v5

go get github.com/go-playground/validator/v10
go get github.com/rs/cors
go get golang.org/x/time

go get github.com/swaggo/swag
go get github.com/swaggo/http-swagger

go get github.com/cloudinary/cloudinary-go/v2

go get github.com/xuri/excelize/v2
go get github.com/phpdave11/gofpdf



Command	Purpose
make run	Starts the backend
make test	Runs all Go tests
make vet	Detects suspicious Go code
make build	Builds the production executable