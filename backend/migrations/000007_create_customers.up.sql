CREATE TABLE customers (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    customer_number VARCHAR(50) NOT NULL,
    customer_type VARCHAR(30) NOT NULL,
    name VARCHAR(180) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(30),
    address TEXT,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_customers_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_customers_tenant_number
        UNIQUE (tenant_id, customer_number),
    CONSTRAINT uq_customers_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_customers_type
        CHECK (
            customer_type IN (
                'individual',
                'business',
                'government',
                'other'
            )
        )
);

CREATE INDEX idx_customers_tenant_name
    ON customers (tenant_id, name);

CREATE INDEX idx_customers_tenant_status
    ON customers (tenant_id, status);
