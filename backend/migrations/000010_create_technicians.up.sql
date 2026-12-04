ALTER TABLE assets
    ADD CONSTRAINT uq_assets_tenant_customer_id
    UNIQUE (tenant_id, customer_id, id);

CREATE TABLE technicians (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    user_id UUID,
    team_id UUID,
    working_calendar_id UUID,
    technician_number VARCHAR(60) NOT NULL,
    full_name VARCHAR(180) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(255),
    profile_photo_url TEXT,
    employment_status VARCHAR(30) NOT NULL,
    availability_status VARCHAR(30) NOT NULL,
    experience_years INTEGER,
    certifications JSONB,
    service_coverage_areas JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_technicians_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_technicians_user
        FOREIGN KEY (tenant_id, user_id)
        REFERENCES users (tenant_id, id),
    CONSTRAINT fk_technicians_team
        FOREIGN KEY (tenant_id, team_id)
        REFERENCES teams (tenant_id, id),
    CONSTRAINT fk_technicians_calendar
        FOREIGN KEY (tenant_id, working_calendar_id)
        REFERENCES working_calendars (tenant_id, id),
    CONSTRAINT uq_technicians_tenant_number
        UNIQUE (tenant_id, technician_number),
    CONSTRAINT uq_technicians_tenant_id
        UNIQUE (tenant_id, id),
    CONSTRAINT chk_technicians_experience
        CHECK (
            experience_years IS NULL
            OR experience_years >= 0
        )
);

CREATE INDEX idx_technicians_tenant_status
    ON technicians (tenant_id, employment_status);

CREATE INDEX idx_technicians_team
    ON technicians (tenant_id, team_id);

CREATE INDEX idx_technicians_availability
    ON technicians (tenant_id, availability_status);
