CREATE TABLE assets (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL,
    location_id UUID,
    asset_number VARCHAR(60) NOT NULL,
    name VARCHAR(180) NOT NULL,
    category VARCHAR(100),
    manufacturer VARCHAR(120),
    model VARCHAR(120),
    serial_number VARCHAR(120),
    installation_date DATE,
    warranty_expiry DATE,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_assets_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_assets_customer
        FOREIGN KEY (tenant_id, customer_id)
        REFERENCES customers (tenant_id, id),
    CONSTRAINT fk_assets_customer_location
        FOREIGN KEY (tenant_id, customer_id, location_id)
        REFERENCES customer_locations (tenant_id, customer_id, id),
    CONSTRAINT uq_assets_tenant_number
        UNIQUE (tenant_id, asset_number),
    CONSTRAINT uq_assets_tenant_id
        UNIQUE (tenant_id, id)
);

CREATE INDEX idx_assets_customer
    ON assets (tenant_id, customer_id);

CREATE INDEX idx_assets_location
    ON assets (tenant_id, location_id);

CREATE INDEX idx_assets_serial_number
    ON assets (tenant_id, serial_number)
    WHERE serial_number IS NOT NULL;

CREATE INDEX idx_assets_tenant_status
    ON assets (tenant_id, status);
