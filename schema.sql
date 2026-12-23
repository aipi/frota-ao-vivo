CREATE TABLE vehicles (
  vehicle_id text PRIMARY KEY,
  company_id text NOT NULL,
  name       text NOT NULL
);

CREATE TABLE vehicle_events (
  id         text PRIMARY KEY,
  vehicle_id text NOT NULL REFERENCES vehicles,
  status     text NOT NULL,
  lat        double precision,
  lng        double precision,
  created_at timestamptz NOT NULL
);

-- Último evento de cada veículo
CREATE VIEW fleet_status AS
SELECT DISTINCT ON (e.vehicle_id)
  e.vehicle_id, v.company_id, v.name, e.status
FROM vehicle_events e
JOIN vehicles v ON v.vehicle_id = e.vehicle_id
ORDER BY e.vehicle_id, e.created_at DESC;
