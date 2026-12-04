# Backend development

## PostgreSQL integration tests

Integration tests use only `TEST_DATABASE_URL`. Point it at a dedicated,
disposable PostgreSQL database whose name ends in `_test`. The test harness
rejects other database names and applies the repository's existing SQL
migrations before opening its database connection. It never drops a database.

```bash
export TEST_DATABASE_URL='postgres://<test-user>:<test-password>@127.0.0.1:5432/simbatech_serviceops_test?sslmode=disable'
make integration
```

Do not set `TEST_DATABASE_URL` to a production or shared application database.
Do not commit real credentials. Without this variable, `go test ./...` skips
the PostgreSQL-only integration cases; `make integration` fails clearly.

## Development seed data

The development seeder is an explicit command and is never run by API startup.
It requires `APP_ENV=development` and uses the configured development database.
The default seed creates a development tenant, generic service categories, and
skills. No SRS or implemented authorization catalog is present in this
repository, so roles and permissions are not invented. Supply approved
role/permission definitions through a JSON manifest when those are available.
Optional users require a precomputed password hash; never put plaintext
passwords in a seed manifest.

```bash
APP_ENV=development go run ./cmd/seed
```

For an approved role/permission catalog, save a manifest and pass its path:

```json
{
  "tenant_name": "ServiceOps Development",
  "roles": [{"name": "SRS-approved role"}],
  "permissions": [{"code": "srs.approved.permission"}],
  "role_permissions": [
    {"role_name": "SRS-approved role", "permission_code": "srs.approved.permission"}
  ],
  "service_categories": ["General service"],
  "skills": ["General maintenance"]
}
```

```bash
APP_ENV=development DEV_SEED_CONFIG=./dev-seed.json go run ./cmd/seed
```

The seed operation is transactional and idempotent on schema-defined natural
keys. It does not run migrations or seed SLA policies and preventive maintenance
schedules.

## Checks

```bash
make format
make unit
make integration
make static-analysis
```
