CREATE TABLE technician_skills (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    technician_id UUID NOT NULL,
    skill_id UUID NOT NULL,
    proficiency_level VARCHAR(30),
    years_of_experience INTEGER,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_technician_skills_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants (id),
    CONSTRAINT fk_technician_skills_technician
        FOREIGN KEY (tenant_id, technician_id)
        REFERENCES technicians (tenant_id, id),
    CONSTRAINT fk_technician_skills_skill
        FOREIGN KEY (tenant_id, skill_id)
        REFERENCES skills (tenant_id, id),
    CONSTRAINT uq_technician_skill
        UNIQUE (tenant_id, technician_id, skill_id),
    CONSTRAINT chk_technician_skill_experience
        CHECK (
            years_of_experience IS NULL
            OR years_of_experience >= 0
        )
);

CREATE INDEX idx_technician_skills_technician
    ON technician_skills (tenant_id, technician_id);

CREATE INDEX idx_technician_skills_skill
    ON technician_skills (tenant_id, skill_id);
