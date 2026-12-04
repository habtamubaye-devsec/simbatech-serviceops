CREATE TABLE attachments (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    uploaded_by UUID,
    work_order_id UUID,
    service_request_id UUID,
    service_report_id UUID,
    storage_provider VARCHAR(30) NOT NULL DEFAULT 'cloudinary',
    public_id TEXT NOT NULL,
    secure_url TEXT NOT NULL,
    original_filename VARCHAR(255),
    resource_type VARCHAR(30),
    format VARCHAR(20),
    file_size_bytes BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_attachments_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_attachments_user
        FOREIGN KEY (tenant_id, uploaded_by)
        REFERENCES users (tenant_id, id),
    CONSTRAINT fk_attachments_work_order
        FOREIGN KEY (tenant_id, work_order_id)
        REFERENCES work_orders (tenant_id, id),
    CONSTRAINT fk_attachments_service_request
        FOREIGN KEY (tenant_id, service_request_id)
        REFERENCES service_requests (tenant_id, id),
    CONSTRAINT fk_attachments_service_report
        FOREIGN KEY (tenant_id, service_report_id)
        REFERENCES service_reports (tenant_id, id),
    CONSTRAINT chk_attachments_file_size
        CHECK (
            file_size_bytes IS NULL
            OR file_size_bytes >= 0
        )
);

CREATE INDEX idx_attachments_work_order
    ON attachments (tenant_id, work_order_id);

CREATE INDEX idx_attachments_service_request
    ON attachments (tenant_id, service_request_id);

CREATE INDEX idx_attachments_service_report
    ON attachments (tenant_id, service_report_id);
