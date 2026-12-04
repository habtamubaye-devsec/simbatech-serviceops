CREATE TABLE sla_policies (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    response_time_minutes INTEGER NOT NULL,
    resolution_time_minutes INTEGER NOT NULL,
    priority VARCHAR(30),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_sla_policies_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_sla_policies_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_sla_response_time
        CHECK (response_time_minutes > 0),
    CONSTRAINT chk_sla_resolution_time
        CHECK (resolution_time_minutes > 0)
);

CREATE INDEX idx_sla_policies_tenant_active
    ON sla_policies (tenant_id, is_active);
