CREATE TABLE user_roles (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL,
    role_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_user_roles_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_user_roles_user
        FOREIGN KEY (tenant_id, user_id)
        REFERENCES users (tenant_id, id),
    CONSTRAINT fk_user_roles_role
        FOREIGN KEY (tenant_id, role_id)
        REFERENCES roles (tenant_id, id),
    CONSTRAINT uq_user_roles_assignment
        UNIQUE (tenant_id, user_id, role_id)
);

CREATE INDEX idx_user_roles_user
    ON user_roles (tenant_id, user_id);

CREATE INDEX idx_user_roles_role
    ON user_roles (tenant_id, role_id);
