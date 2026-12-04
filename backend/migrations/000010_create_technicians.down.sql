DROP TABLE IF EXISTS technicians;

ALTER TABLE assets
    DROP CONSTRAINT IF EXISTS uq_assets_tenant_customer_id;
