CREATE TABLE IF NOT EXISTS consignment_request_media (
 request_id uuid PRIMARY KEY REFERENCES consignment_requests(id) ON DELETE CASCADE,
 size_label varchar(40) NOT NULL DEFAULT '',
 photos text[] NOT NULL DEFAULT '{}',
 CHECK(cardinality(photos)<=5),
 CHECK(octet_length(array_to_string(photos,''))<=2250000)
);
