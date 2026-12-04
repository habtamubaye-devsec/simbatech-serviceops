CREATE TABLE service_reports (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    work_order_id UUID NOT NULL,
    inspection_id UUID,
    report_number VARCHAR(60) NOT NULL,
    technician_id UUID NOT NULL,
    work_performed TEXT,
    findings TEXT,
    recommendations TEXT,
    completion_summary TEXT,
    customer_feedback TEXT,
    reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_service_reports_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_service_reports_work_order
        FOREIGN KEY (tenant_id, work_order_id)
        REFERENCES work_orders (tenant_id, id),
    CONSTRAINT fk_service_reports_inspection
        FOREIGN KEY (tenant_id, inspection_id)
        REFERENCES inspections (tenant_id, id),
    CONSTRAINT fk_service_reports_technician
        FOREIGN KEY (tenant_id, technician_id)
        REFERENCES technicians (tenant_id, id),
    CONSTRAINT uq_service_reports_number
        UNIQUE (tenant_id, report_number),
    CONSTRAINT uq_service_reports_tenant_id
        UNIQUE (tenant_id, id)
);

CREATE INDEX idx_service_reports_work_order
    ON service_reports (tenant_id, work_order_id);
