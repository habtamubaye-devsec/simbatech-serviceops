CREATE TABLE role_permissions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    role_id UUID NOT NULL,
    permission_id UUID NOT NULL,
    CONSTRAINT fk_role_permissions_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_role_permissions_role
        FOREIGN KEY (tenant_id, role_id)
        REFERENCES roles (tenant_id, id),
    CONSTRAINT fk_role_permissions_permission
        FOREIGN KEY (permission_id)
        REFERENCES permissions (id),
    CONSTRAINT uq_role_permissions_assignment
        UNIQUE (tenant_id, role_id, permission_id)
);

CREATE INDEX idx_role_permissions_role
    ON role_permissions (tenant_id, role_id);

CREATE INDEX idx_role_permissions_permission
    ON role_permissions (permission_id);
