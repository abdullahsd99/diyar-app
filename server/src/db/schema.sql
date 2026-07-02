-- Diyar backend schema (SQLite via node:sqlite)
-- One workshop/supplier can serve many requests; every request tracks its own
-- chat, quotation, payments, and commission — never shared across requests.

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  district TEXT,
  region TEXT NOT NULL DEFAULT 'الرياض',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tag TEXT,
  description TEXT,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS subcategories (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES categories(id),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT
);

-- Supplier/workshop profile. `phone` is operational data for the admin/ops
-- team only — API responses for customer-facing routes must never include it.
CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  subcategory_names TEXT NOT NULL DEFAULT '[]',
  city TEXT NOT NULL DEFAULT 'الرياض',
  districts_served TEXT NOT NULL DEFAULT '[]',
  phone TEXT NOT NULL,
  rating REAL NOT NULL DEFAULT 0,
  completed_orders INTEGER NOT NULL DEFAULT 0,
  avg_response_minutes INTEGER NOT NULL DEFAULT 0,
  complaint_rate REAL NOT NULL DEFAULT 0,
  availability_status TEXT NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available','busy','offline')),
  commission_rate REAL NOT NULL DEFAULT 15,
  portfolio_images TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Every request gets a unique, human-facing request_no (RQ-xxxxx). Everything
-- else in the system (chat, quotation, payments, commission, warranty) hangs
-- off request_id so it can never be reattached to the wrong request.
CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  request_no TEXT UNIQUE NOT NULL,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  category_id TEXT NOT NULL REFERENCES categories(id),
  subcategory_id TEXT NOT NULL REFERENCES subcategories(id),
  description TEXT NOT NULL DEFAULT '',
  photos TEXT NOT NULL DEFAULT '[]',
  district TEXT,
  measurements TEXT,
  needs_site_visit INTEGER NOT NULL DEFAULT 0,
  preferred_contact_time TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN (
    'new','assigned','chat_opened','awaiting_quote','awaiting_approval',
    'awaiting_deposit','in_progress','ready_for_delivery',
    'awaiting_final_payment','delivered','under_warranty','closed'
  )),
  supplier_id TEXT REFERENCES suppliers(id),
  assigned_at TEXT,
  delivery_code TEXT,
  delivered_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_requests_customer ON requests(customer_id);
CREATE INDEX IF NOT EXISTS idx_requests_supplier ON requests(supplier_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);

-- Request-based chat. sender_type distinguishes the customer, the assigned
-- workshop, the platform admin (standing in for the workshop until a
-- supplier portal exists), and system notices. Never a general chat outside
-- a request_id.
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id),
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer','supplier','admin','system')),
  sender_label TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('text','image','quote','warn','system')),
  body TEXT,
  image_url TEXT,
  quotation_id TEXT REFERENCES quotations(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_messages_request ON messages(request_id);

-- Every blocked contact-info attempt is logged (not delivered to the other
-- side) so admin can review abuse/compliance without the raw text ever
-- reaching the chat thread.
CREATE TABLE IF NOT EXISTS blocked_attempts (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id),
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer','supplier','admin')),
  raw_text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_blocked_request ON blocked_attempts(request_id);

CREATE TABLE IF NOT EXISTS quotations (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id),
  total_price REAL NOT NULL,
  execution_duration_days INTEGER NOT NULL,
  deposit_amount REAL NOT NULL,
  remaining_amount REAL NOT NULL,
  warranty_months INTEGER NOT NULL,
  scope_of_work TEXT NOT NULL DEFAULT '',
  workshop_notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  approved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_quotations_request ON quotations(request_id);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id),
  type TEXT NOT NULL CHECK (type IN ('deposit','final')),
  amount REAL NOT NULL,
  method TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid')),
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_payments_request ON payments(request_id);

-- Commission is derived automatically from the approved quotation total and
-- is only ever read by admin-scoped routes — customer- and (future)
-- supplier-facing routes must not select from this table.
CREATE TABLE IF NOT EXISTS commissions (
  id TEXT PRIMARY KEY,
  request_id TEXT UNIQUE NOT NULL REFERENCES requests(id),
  total_value REAL NOT NULL,
  commission_rate REAL NOT NULL,
  commission_amount REAL NOT NULL,
  workshop_payout REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ratings (
  id TEXT PRIMARY KEY,
  request_id TEXT UNIQUE NOT NULL REFERENCES requests(id),
  quality INTEGER NOT NULL,
  timeliness INTEGER NOT NULL,
  communication INTEGER NOT NULL,
  match_accuracy INTEGER NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS warranty_requests (
  id TEXT PRIMARY KEY,
  warranty_no TEXT UNIQUE NOT NULL,
  request_id TEXT NOT NULL REFERENCES requests(id),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  opened_at TEXT NOT NULL DEFAULT (datetime('now'))
);
