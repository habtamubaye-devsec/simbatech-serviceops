CREATE TABLE maintenance_schedules (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    asset_id UUID NOT NULL,
    service_category_id UUID,
    name VARCHAR(180) NOT NULL,
    description TEXT,
    frequency_type VARCHAR(30) NOT NULL,
    frequency_interval INTEGER NOT NULL,
    start_date DATE NOT NULL,
    next_due_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_maintenance_schedules_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_maintenance_schedules_asset
        FOREIGN KEY (tenant_id, asset_id)
        REFERENCES assets (tenant_id, id),
    CONSTRAINT fk_maintenance_schedules_category
        FOREIGN KEY (tenant_id, service_category_id)
        REFERENCES service_categories (tenant_id, id),
    CONSTRAINT uq_maintenance_schedules_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_maintenance_frequency
        CHECK (frequency_interval > 0),
    CONSTRAINT chk_maintenance_frequency_type
        CHECK (
            frequency_type IN (
                'daily',
                'weekly',
                'monthly',
                'yearly'
            )
        )
);

CREATE INDEX idx_maintenance_schedules_due
    ON maintenance_schedules (tenant_id, next_due_date);

CREATE INDEX idx_maintenance_schedules_asset
    ON maintenance_schedules (tenant_id, asset_id);
