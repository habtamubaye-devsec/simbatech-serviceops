CREATE TABLE work_order_technicians (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    work_order_id UUID NOT NULL,
    technician_id UUID NOT NULL,
    assignment_status VARCHAR(30) NOT NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_wo_technicians_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_wo_technicians_order
        FOREIGN KEY (tenant_id, work_order_id)
        REFERENCES work_orders (tenant_id, id),
    CONSTRAINT fk_wo_technicians_technician
        FOREIGN KEY (tenant_id, technician_id)
        REFERENCES technicians (tenant_id, id),
    CONSTRAINT uq_work_order_technician
        UNIQUE (tenant_id, work_order_id, technician_id)
);

CREATE INDEX idx_wo_technicians_technician
    ON work_order_technicians (tenant_id, technician_id);

CREATE INDEX idx_wo_technicians_order
    ON work_order_technicians (tenant_id, work_order_id);
