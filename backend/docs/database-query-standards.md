# Database Query Standards

These standards apply to repository and service code using the existing PostgreSQL schema. SQL migrations remain authoritative; application code must not use `AutoMigrate`.

## Tenant isolation

- Obtain tenant identity from authenticated application context with `repositories.TenantID(ctx)`. Never use a request-provided `tenant_id` as the authorization boundary.
- The authentication layer must populate that context only after verifying the principal, using `tenancy.WithTenantID`.
- Every tenant-owned read, list, count, update, and delete must constrain both the tenant and the record or relation being addressed. Use `repositories.TenantQuery` for base queries, then add the record ID or related-record predicate.
- A create operation must set `tenant_id` from the trusted context, overriding any value on the input model.
- Missing tenant context must fail closed. Do not retry the operation without the tenant predicate.
- For joined queries, qualify tenant and sort/filter columns with their table names to avoid ambiguity.

```go
query, tenantID, err := repositories.TenantQuery(ctx, db)
if err != nil {
	return err
}
err = query.Where("id = ?", recordID).First(&record).Error
```

Tenant-scoped relationships require both application query scoping and database composite foreign keys, such as `(tenant_id, customer_id)`. GORM associations and preloads are not an isolation boundary by themselves. Keep association tags composite where the schema defines composite keys, and retain the SQL constraints. Preload only from a tenant-scoped parent query and verify that the related models and foreign keys include the same tenant key.

## Transactions

Use `database.WithTransaction` for writes that make up one business operation. Every repository used inside the callback must be constructed with the callback's `tx`, not the root `*gorm.DB`.

```go
err := database.WithTransaction(ctx, db, func(tx *gorm.DB) error {
	customerRepo := customers.NewRepository(tx)
	locationRepo := locations.NewRepository(tx)
	if err := customerRepo.Create(ctx, customer); err != nil {
		return err
	}
	return locationRepo.Create(ctx, location)
})
```

The callback must return errors instead of swallowing them. A nil return commits; a non-nil return rolls back. Avoid performing unrelated external side effects inside the callback.

Work-order status changes must be validated by the service-layer `StatusTransitionValidator` and performed through `work_orders.Service.ChangeStatus`. That operation locks and reads the tenant-scoped work order, validates the requested transition, updates the status, and inserts append-only status history in one transaction. Generic repository updates intentionally do not update the status column. Do not invent a status set or transition graph in repository code.

## Query safety and pagination

- Use parameterized values; never concatenate request values into SQL.
- Expose only allowlisted filters and sort keys. `repositories.ApplyFilters` and `repositories.FindPage` accept fixed column maps, not caller-provided SQL expressions.
- Apply tenant and relationship predicates before counting or paginating.
- Keep page size bounded by `repositories.MaxPageSize`.
- Map database errors to platform errors. Do not return raw PostgreSQL errors to API clients.

## Data integrity and history

- Generate UUIDs for new records where migrations do not provide a database default.
- Persist application timestamps in UTC. The PostgreSQL connection configures the session timezone as UTC.
- Let migration-defined unique constraints and foreign keys arbitrate conflicting or cross-tenant references; translate those errors rather than bypassing them.
- Preserve audit logs and work-order status history as append-only records. Do not add ordinary update or delete methods for them.
- Preserve JSONB fields through the existing model mappings and do not silently coerce invalid values.
- Do not add SLA calculations or preventive-maintenance behavior; those are Phase 2 features.

## Current integration boundary

The repository currently has no implemented authentication middleware or SRS document. Until authentication code is added, callers must not populate tenant context from request fields; repository calls without a verified tenant context return an authorization error.
