DROP INDEX IF EXISTS idx_work_orders_sla_policy;

ALTER TABLE work_orders
    DROP CONSTRAINT IF EXISTS fk_work_orders_sla_policy;

ALTER TABLE work_orders
    DROP COLUMN IF EXISTS sla_policy_id;
