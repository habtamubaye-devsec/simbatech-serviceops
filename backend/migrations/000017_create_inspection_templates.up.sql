CREATE TABLE inspection_templates (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    name VARCHAR(180) NOT NULL,
    description TEXT,
    service_category_id UUID,
    version INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_inspection_templates_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_inspection_templates_category
        FOREIGN KEY (tenant_id, service_category_id)
        REFERENCES service_categories (tenant_id, id),
    CONSTRAINT uq_inspection_templates_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_inspection_template_version
        CHECK (version > 0)
);

CREATE INDEX idx_inspection_templates_tenant_active
    ON inspection_templates (tenant_id, is_active);

CREATE TABLE inspection_template_items (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    template_id UUID NOT NULL,
    question TEXT NOT NULL,
    response_type VARCHAR(30) NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL,
    options JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_inspection_items_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_inspection_items_template
        FOREIGN KEY (tenant_id, template_id)
        REFERENCES inspection_templates (tenant_id, id),
    CONSTRAINT uq_inspection_items_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT uq_inspection_item_order
        UNIQUE (tenant_id, template_id, display_order),
    CONSTRAINT chk_inspection_item_order
        CHECK (display_order >= 0)
);

CREATE INDEX idx_inspection_items_template
    ON inspection_template_items (tenant_id, template_id);
