ALTER TABLE work_orders
    ADD COLUMN sla_policy_id UUID;

ALTER TABLE work_orders
    ADD CONSTRAINT fk_work_orders_sla_policy
    FOREIGN KEY (tenant_id, sla_policy_id)
    REFERENCES sla_policies (tenant_id, id);

CREATE INDEX idx_work_orders_sla_policy
    ON work_orders (tenant_id, sla_policy_id);
