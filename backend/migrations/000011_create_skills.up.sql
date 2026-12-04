CREATE TABLE skills (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_skills_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_skills_tenant_name
        UNIQUE (tenant_id, name),
    CONSTRAINT uq_skills_tenant_id
        UNIQUE (tenant_id, id)
);

CREATE INDEX idx_skills_tenant_active
    ON skills (tenant_id, is_active);
