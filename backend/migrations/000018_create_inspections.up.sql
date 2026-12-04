CREATE TABLE inspections (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    work_order_id UUID NOT NULL,
    template_id UUID,
    technician_id UUID,
    inspection_number VARCHAR(60) NOT NULL,
    status VARCHAR(30) NOT NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    general_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_inspections_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_inspections_work_order
        FOREIGN KEY (tenant_id, work_order_id)
        REFERENCES work_orders (tenant_id, id),
    CONSTRAINT fk_inspections_template
        FOREIGN KEY (tenant_id, template_id)
        REFERENCES inspection_templates (tenant_id, id),
    CONSTRAINT fk_inspections_technician
        FOREIGN KEY (tenant_id, technician_id)
        REFERENCES technicians (tenant_id, id),
    CONSTRAINT uq_inspections_number
        UNIQUE (tenant_id, inspection_number),
    CONSTRAINT uq_inspections_tenant_id
        UNIQUE (tenant_id, id)
);

CREATE INDEX idx_inspections_work_order
    ON inspections (tenant_id, work_order_id);

CREATE INDEX idx_inspections_technician
    ON inspections (tenant_id, technician_id);

CREATE INDEX idx_inspections_status
    ON inspections (tenant_id, status);
