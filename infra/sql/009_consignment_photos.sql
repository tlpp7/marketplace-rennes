-- Apply after a verified PostgreSQL backup; no existing consignment records are changed.
CREATE TABLE IF NOT EXISTS consignment_photos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 request_id uuid NOT NULL REFERENCES consignment_requests(id) ON DELETE CASCADE,
 owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 mime_type text NOT NULL CHECK (mime_type IN ('image/jpeg','image/png','image/webp')),
 bytes bytea NOT NULL CHECK (octet_length(bytes) BETWEEN 1 AND 2097152),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS consignment_photos_owner_request_idx ON consignment_photos(owner_id,request_id,created_at);
