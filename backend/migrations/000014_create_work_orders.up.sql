CREATE TABLE work_orders (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    work_order_number VARCHAR(60) NOT NULL,
    service_request_id UUID,
    customer_id UUID NOT NULL,
    location_id UUID,
    asset_id UUID,
    service_category_id UUID,
    assigned_team_id UUID,
    work_order_type VARCHAR(80) NOT NULL,
    problem_description TEXT NOT NULL,
    work_instructions TEXT,
    priority VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL,
    scheduled_at TIMESTAMPTZ,
    scheduled_end_at TIMESTAMPTZ,
    estimated_duration_minutes INTEGER,
    actual_duration_minutes INTEGER,
    required_skills JSONB,
    required_tools JSONB,
    required_materials JSONB,
    internal_notes TEXT,
    customer_visible_notes TEXT,
    completion_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_work_orders_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_work_orders_request
        FOREIGN KEY (tenant_id, service_request_id)
        REFERENCES service_requests (tenant_id, id),
    CONSTRAINT fk_work_orders_customer
        FOREIGN KEY (tenant_id, customer_id)
        REFERENCES customers (tenant_id, id),
    CONSTRAINT fk_work_orders_location
        FOREIGN KEY (tenant_id, customer_id, location_id)
        REFERENCES customer_locations (tenant_id, customer_id, id),
    CONSTRAINT fk_work_orders_asset
        FOREIGN KEY (tenant_id, customer_id, asset_id)
        REFERENCES assets (tenant_id, customer_id, id),
    CONSTRAINT fk_work_orders_category
        FOREIGN KEY (tenant_id, service_category_id)
        REFERENCES service_categories (tenant_id, id),
    CONSTRAINT fk_work_orders_team
        FOREIGN KEY (tenant_id, assigned_team_id)
        REFERENCES teams (tenant_id, id),
    CONSTRAINT uq_work_orders_number
        UNIQUE (tenant_id, work_order_number),
    CONSTRAINT uq_work_orders_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_work_orders_estimated_duration
        CHECK (
            estimated_duration_minutes IS NULL
            OR estimated_duration_minutes >= 0
        ),
    CONSTRAINT chk_work_orders_actual_duration
        CHECK (
            actual_duration_minutes IS NULL
            OR actual_duration_minutes >= 0
        )
);

CREATE INDEX idx_work_orders_tenant_status
    ON work_orders (tenant_id, status);

CREATE INDEX idx_work_orders_customer
    ON work_orders (tenant_id, customer_id);

CREATE INDEX idx_work_orders_schedule
    ON work_orders (tenant_id, scheduled_at);

CREATE INDEX idx_work_orders_team
    ON work_orders (tenant_id, assigned_team_id);
