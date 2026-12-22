-- Apply this migration to the same Cloudflare D1 database bound as env.DB.
CREATE TABLE IF NOT EXISTS solar_suppliers (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 supplier_name TEXT NOT NULL,
 country TEXT NOT NULL,
 contact_name TEXT,
 email TEXT,
 phone TEXT,
 website TEXT,
 product_categories TEXT,
 certifications TEXT,
 after_sales_support TEXT,
 notes TEXT,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_solar_suppliers_name ON solar_suppliers(supplier_name);

CREATE TABLE IF NOT EXISTS solar_supplier_quotes (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 reference TEXT NOT NULL UNIQUE,
 supplier_id INTEGER NOT NULL REFERENCES solar_suppliers(id),
 project_id INTEGER REFERENCES solar_project_enquiries(id),
 system_summary TEXT NOT NULL,
 panel_spec TEXT,
 inverter_spec TEXT,
 battery_spec TEXT,
 other_components TEXT,
 equipment_price REAL NOT NULL DEFAULT 0,
 freight_cost REAL NOT NULL DEFAULT 0,
 clearing_cost REAL NOT NULL DEFAULT 0,
 local_delivery_cost REAL NOT NULL DEFAULT 0,
 installation_cost REAL NOT NULL DEFAULT 0,
 currency TEXT NOT NULL DEFAULT 'USD',
 exchange_rate_to_kes REAL NOT NULL DEFAULT 1,
 total_landed_kes REAL NOT NULL DEFAULT 0,
 warranty_years REAL,
 delivery_days INTEGER,
 delivery_terms TEXT,
 payment_terms TEXT,
 certifications TEXT,
 after_sales_support TEXT,
 validity_date TEXT,
 notes TEXT,
 status TEXT NOT NULL DEFAULT 'Received' CHECK(status IN ('Received','Under review','Shortlisted','Selected','Not selected','Expired')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_solar_quotes_supplier ON solar_supplier_quotes(supplier_id);
CREATE INDEX IF NOT EXISTS idx_solar_quotes_project ON solar_supplier_quotes(project_id);
CREATE INDEX IF NOT EXISTS idx_solar_quotes_status ON solar_supplier_quotes(status);