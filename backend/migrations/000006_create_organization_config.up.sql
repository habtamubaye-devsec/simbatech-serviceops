-- Service categories
CREATE TABLE service_categories (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_service_categories_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_service_categories_tenant_name
        UNIQUE (tenant_id, name),
    CONSTRAINT uq_service_categories_tenant_id
        UNIQUE (tenant_id, id)
);

-- Teams
CREATE TABLE teams (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_teams_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_teams_tenant_name
        UNIQUE (tenant_id, name),
    CONSTRAINT uq_teams_tenant_id
        UNIQUE (tenant_id, id)
);

-- Working calendars
CREATE TABLE working_calendars (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    timezone VARCHAR(80) NOT NULL,
    weekly_schedule JSONB NOT NULL,
    holidays JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_working_calendars_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_working_calendars_tenant_name
        UNIQUE (tenant_id, name),
    CONSTRAINT uq_working_calendars_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_weekly_schedule_object
        CHECK (jsonb_typeof(weekly_schedule) = 'object'),
    CONSTRAINT chk_holidays_array
        CHECK (
            holidays IS NULL
            OR jsonb_typeof(holidays) = 'array'
        )
);

-- Supporting indexes
CREATE INDEX idx_service_categories_tenant_active
    ON service_categories (tenant_id, is_active);

CREATE INDEX idx_teams_tenant_active
    ON teams (tenant_id, is_active);

CREATE INDEX idx_working_calendars_tenant_active
    ON working_calendars (tenant_id, is_active);
