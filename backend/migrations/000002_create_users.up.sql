CREATE TABLE users (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    password_hash TEXT NOT NULL,
    status VARCHAR(30) NOT NULL,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_users_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT uq_users_tenant_email
        UNIQUE (tenant_id, email),
    CONSTRAINT uq_users_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_users_status
        CHECK (
            status IN (
                'active',
                'inactive',
                'suspended'
            )
        )
);

CREATE INDEX idx_users_tenant_status
    ON users (tenant_id, status);
