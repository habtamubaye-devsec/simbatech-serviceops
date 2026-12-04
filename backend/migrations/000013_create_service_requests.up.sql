CREATE TABLE service_requests (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    request_number VARCHAR(60) NOT NULL,
    customer_id UUID NOT NULL,
    location_id UUID,
    asset_id UUID,
    service_category_id UUID,
    subject VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL,
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_service_requests_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_service_requests_customer
        FOREIGN KEY (tenant_id, customer_id)
        REFERENCES customers (tenant_id, id),
    CONSTRAINT fk_service_requests_location
        FOREIGN KEY (tenant_id, customer_id, location_id)
        REFERENCES customer_locations (tenant_id, customer_id, id),
    CONSTRAINT fk_service_requests_asset
        FOREIGN KEY (tenant_id, customer_id, asset_id)
        REFERENCES assets (tenant_id, customer_id, id),
    CONSTRAINT fk_service_requests_category
        FOREIGN KEY (tenant_id, service_category_id)
        REFERENCES service_categories (tenant_id, id),
    CONSTRAINT uq_service_requests_number
        UNIQUE (tenant_id, request_number),
    CONSTRAINT uq_service_requests_tenant_id
        UNIQUE (tenant_id, id)
);

CREATE INDEX idx_service_requests_customer
    ON service_requests (tenant_id, customer_id);

CREATE INDEX idx_service_requests_status
    ON service_requests (tenant_id, status, priority);

CREATE INDEX idx_service_requests_created
    ON service_requests (tenant_id, requested_at);
