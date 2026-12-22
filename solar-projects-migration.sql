CREATE TABLE IF NOT EXISTS solar_project_enquiries (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 reference TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 phone TEXT NOT NULL,
 email TEXT,
 location TEXT NOT NULL,
 project_type TEXT NOT NULL,
 stage TEXT,
 loads TEXT,
 bill TEXT,
 backup TEXT,
 supply TEXT,
 budget TEXT,
 details TEXT,
 status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New','Under review','Awaiting supplier quotes','Quotation prepared','Sent to customer','Approved','Declined','Completed','Archived')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_solar_projects_created ON solar_project_enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_solar_projects_status ON solar_project_enquiries(status);
