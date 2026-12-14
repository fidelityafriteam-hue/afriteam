CREATE TABLE IF NOT EXISTS partnership_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  partnership_type TEXT NOT NULL,
  categories TEXT NOT NULL,
  country TEXT NOT NULL,
  company_name TEXT NOT NULL,
  registration_number TEXT,
  website TEXT,
  business_location TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  job_title TEXT,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  markets TEXT,
  catalogue_url TEXT,
  proposal TEXT NOT NULL,
  requirements TEXT,
  consent INTEGER NOT NULL CHECK (consent = 1),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New','Under review','Due diligence','Contacted','Approved','Declined','Archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_partnership_created ON partnership_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partnership_status ON partnership_applications(status);
