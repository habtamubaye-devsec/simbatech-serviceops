CREATE TABLE inspection_responses (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    inspection_id UUID NOT NULL,
    template_item_id UUID NOT NULL,
    response_value JSONB,
    notes TEXT,
    is_passed BOOLEAN,
    responded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_inspection_responses_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_inspection_responses_inspection
        FOREIGN KEY (tenant_id, inspection_id)
        REFERENCES inspections (tenant_id, id),
    CONSTRAINT fk_inspection_responses_item
        FOREIGN KEY (tenant_id, template_item_id)
        REFERENCES inspection_template_items (tenant_id, id),
    CONSTRAINT uq_inspection_response_item
        UNIQUE (tenant_id, inspection_id, template_item_id)
);

CREATE INDEX idx_inspection_responses_inspection
    ON inspection_responses (tenant_id, inspection_id);
