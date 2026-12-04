CREATE TABLE work_order_status_history (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    work_order_id UUID NOT NULL,
    previous_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    changed_by UUID,
    change_reason TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_wo_history_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_wo_history_order
        FOREIGN KEY (tenant_id, work_order_id)
        REFERENCES work_orders (tenant_id, id),
    CONSTRAINT fk_wo_history_user
        FOREIGN KEY (tenant_id, changed_by)
        REFERENCES users (tenant_id, id)
);

CREATE INDEX idx_wo_history_order
    ON work_order_status_history (tenant_id, work_order_id, changed_at);
