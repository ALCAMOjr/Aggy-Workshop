-- Autos del Norte workshop schema (PostgreSQL 18).
-- Run this file on an empty database. Service changes must update the order and
-- insert its history row in the same transaction to keep both views consistent.

-- A customer can own several vehicles. Contact information belongs to the
-- customer, while vehicle mileage is captured separately for each service.
CREATE TABLE customers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL CHECK (btrim(first_name) <> ''),
    last_name VARCHAR(100) NOT NULL CHECK (btrim(last_name) <> ''),
    phone VARCHAR(30) NOT NULL CHECK (btrim(phone) <> ''),
    email VARCHAR(254),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT customers_email_not_blank CHECK (email IS NULL OR btrim(email) <> '')
);

CREATE TABLE vehicles (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
    make VARCHAR(80) NOT NULL CHECK (btrim(make) <> ''),
    model VARCHAR(120) NOT NULL CHECK (btrim(model) <> ''),
    license_plate VARCHAR(20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT vehicles_license_plate_not_blank
        CHECK (license_plate IS NULL OR btrim(license_plate) <> ''),
    CONSTRAINT vehicles_customer_id_id_unique UNIQUE (customer_id, id)
);

-- Advisors are staff records only; this schema does not create login users.
CREATE TABLE advisors (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL CHECK (btrim(first_name) <> ''),
    last_name VARCHAR(100) NOT NULL CHECK (btrim(last_name) <> ''),
    phone VARCHAR(30),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT advisors_phone_not_blank CHECK (phone IS NULL OR btrim(phone) <> '')
);

-- A lookup table makes the available statuses explicit and easy to display.
CREATE TABLE service_statuses (
    code VARCHAR(32) PRIMARY KEY,
    label VARCHAR(80) NOT NULL,
    display_order SMALLINT NOT NULL UNIQUE CHECK (display_order > 0),
    is_terminal BOOLEAN NOT NULL DEFAULT false
);

INSERT INTO service_statuses (code, label, display_order, is_terminal) VALUES
    ('CREATED', 'Creado', 1, false),
    ('IN_PROGRESS', 'En proceso', 2, false),
    ('READY_FOR_PICKUP', 'Listo para recoger', 3, true);

CREATE TABLE service_orders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
    vehicle_id BIGINT NOT NULL,
    advisor_id BIGINT NOT NULL REFERENCES advisors (id) ON DELETE RESTRICT,
    service_description TEXT NOT NULL CHECK (btrim(service_description) <> ''),
    mileage_km INTEGER NOT NULL CHECK (mileage_km >= 0),
    status_code VARCHAR(32) NOT NULL DEFAULT 'CREATED'
        REFERENCES service_statuses (code) ON DELETE RESTRICT,
    public_tracking_token UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT service_orders_customer_vehicle_fk
        FOREIGN KEY (customer_id, vehicle_id)
        REFERENCES vehicles (customer_id, id) ON DELETE RESTRICT
);

-- An order must start as CREATED even if a caller explicitly sends a status.
CREATE FUNCTION enforce_initial_service_status()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.status_code <> 'CREATED' THEN
        RAISE EXCEPTION 'A new service order must start with status CREATED';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER service_orders_initial_status
BEFORE INSERT ON service_orders
FOR EACH ROW EXECUTE FUNCTION enforce_initial_service_status();

-- The first event has no previous status. Each later event names both statuses
-- and the advisor who recorded the transition; notes are optional.
CREATE TABLE service_status_history (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    service_order_id BIGINT NOT NULL
        REFERENCES service_orders (id) ON DELETE RESTRICT,
    from_status_code VARCHAR(32)
        REFERENCES service_statuses (code) ON DELETE RESTRICT,
    to_status_code VARCHAR(32) NOT NULL
        REFERENCES service_statuses (code) ON DELETE RESTRICT,
    changed_by_advisor_id BIGINT NOT NULL
        REFERENCES advisors (id) ON DELETE RESTRICT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    note TEXT,
    CONSTRAINT service_status_history_valid_transition CHECK (
        (from_status_code IS NULL AND to_status_code = 'CREATED') OR
        (from_status_code IS NOT NULL AND from_status_code <> to_status_code
            AND to_status_code <> 'CREATED')
    ),
    CONSTRAINT service_status_history_note_not_blank
        CHECK (note IS NULL OR btrim(note) <> '')
);

CREATE UNIQUE INDEX service_status_history_one_created_event
    ON service_status_history (service_order_id)
    WHERE from_status_code IS NULL;

CREATE INDEX vehicles_customer_id_idx ON vehicles (customer_id);
CREATE INDEX service_orders_customer_created_idx
    ON service_orders (customer_id, created_at DESC);
CREATE INDEX service_orders_advisor_status_idx
    ON service_orders (advisor_id, status_code, created_at DESC);
CREATE INDEX service_orders_vehicle_created_idx
    ON service_orders (vehicle_id, created_at DESC);
CREATE INDEX service_status_history_order_changed_idx
    ON service_status_history (service_order_id, changed_at, id);

-- Keep modification timestamps current without depending on every API query.
CREATE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER customers_updated_at
BEFORE UPDATE ON customers
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER vehicles_updated_at
BEFORE UPDATE ON vehicles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER advisors_updated_at
BEFORE UPDATE ON advisors
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER service_orders_updated_at
BEFORE UPDATE ON service_orders
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
