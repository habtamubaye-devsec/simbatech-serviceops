CREATE TABLE tenants (
    id UUID PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    registration_number VARCHAR(100),
    industry VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(30),
    address TEXT,
    logo_url TEXT,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_tenants_status
        CHECK (
            status IN (
                'pending',
                'active',
                'suspended',
                'deactivated'
            )
        )
);

CREATE UNIQUE INDEX uq_tenants_registration_number
    ON tenants (registration_number)
    WHERE registration_number IS NOT NULL;