-- API.Arab Database Schema (Cloudflare D1)
-- Run: wrangler d1 execute api-arab-db --file=./schema.sql

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  company TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  country TEXT DEFAULT '',
  role TEXT DEFAULT 'user',
  is_active INTEGER DEFAULT 1,
  email_verified INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  plan_type TEXT NOT NULL DEFAULT 'free',
  tokens_limit INTEGER NOT NULL DEFAULT 1000,
  tokens_used INTEGER NOT NULL DEFAULT 0,
  api_limit INTEGER NOT NULL DEFAULT 5,
  price_monthly REAL DEFAULT 0,
  price_yearly REAL DEFAULT 0,
  start_date TEXT DEFAULT (datetime('now')),
  end_date TEXT,
  status TEXT DEFAULT 'active',
  auto_renew INTEGER DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS api_endpoints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  method TEXT NOT NULL DEFAULT 'GET',
  path TEXT NOT NULL,
  response_type TEXT DEFAULT 'json',
  response_template TEXT DEFAULT '{"message": "Hello World"}',
  headers_config TEXT DEFAULT '{}',
  delay_min INTEGER DEFAULT 0,
  delay_max INTEGER DEFAULT 0,
  status_code INTEGER DEFAULT 200,
  is_active INTEGER DEFAULT 1,
  is_public INTEGER DEFAULT 0,
  version TEXT DEFAULT 'v1',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  key TEXT UNIQUE NOT NULL,
  permissions TEXT DEFAULT 'read',
  is_active INTEGER DEFAULT 1,
  last_used TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  expires_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS token_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  api_key_id INTEGER,
  api_endpoint_id INTEGER,
  tokens_used INTEGER NOT NULL DEFAULT 1,
  endpoint_path TEXT,
  method TEXT,
  status_code INTEGER,
  ip_address TEXT,
  country TEXT DEFAULT '',
  timestamp TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (api_key_id) REFERENCES api_keys(id) ON DELETE SET NULL,
  FOREIGN KEY (api_endpoint_id) REFERENCES api_endpoints(id) ON DELETE SET NULL
);

-- Arab Payment Gateways
CREATE TABLE IF NOT EXISTS payment_methods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  country TEXT NOT NULL,
  icon TEXT DEFAULT '',
  is_active INTEGER DEFAULT 1
);

INSERT OR IGNORE INTO payment_methods (code, name, name_ar, country, icon) VALUES
('fawry', 'Fawry', 'فوري', 'EG', ''),
('instapay', 'InstaPay', 'إنستا باي', 'EG', ''),
('vodafone_cash', 'Vodafone Cash', 'فودافون كاش', 'EG', ''),
('mada', 'Mada', 'مدى', 'SA', ''),
('sadad', 'SADAD', 'سداد', 'SA', ''),
('stc_pay', 'STC Pay', 'إس تي سي باي', 'SA', ''),
('knet', 'KNET', 'كي نت', 'KW', ''),
('benefit', 'BenefitPay', 'بينفت باي', 'BH', ''),
('nps', 'NPS', 'نظام المدفوعات', 'QA', ''),
('oman_net', 'OmanNet', 'عمان نت', 'OM', ''),
('e_fawateer', 'eFAWATEERcom', 'اي فواتيركم', 'JO', ''),
('amex', 'American Express', 'أمريكان إكسبرس', 'AE', ''),
('apple_pay', 'Apple Pay', 'أبل باي', 'AE', ''),
('paypal', 'PayPal', 'باي بال', 'INTL', ''),
('stripe', 'Stripe', 'سترايب', 'INTL', '');

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  subscription_id INTEGER,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'USD',
  payment_method TEXT DEFAULT 'stripe',
  gateway_payment_id TEXT,
  transaction_id TEXT,
  invoice_number TEXT,
  status TEXT DEFAULT 'pending',
  notes TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  payment_id INTEGER,
  invoice_number TEXT UNIQUE NOT NULL,
  amount REAL NOT NULL,
  tax_amount REAL DEFAULT 0,
  total_amount REAL NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending',
  due_date TEXT,
  paid_at TEXT,
  pdf_url TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS webhooks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  url TEXT NOT NULL,
  events TEXT DEFAULT '[]',
  secret TEXT DEFAULT '',
  is_active INTEGER DEFAULT 1,
  last_triggered TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS webhook_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  webhook_id INTEGER NOT NULL,
  event TEXT NOT NULL,
  payload TEXT DEFAULT '{}',
  response_status INTEGER,
  response_body TEXT,
  status TEXT DEFAULT 'pending',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (webhook_id) REFERENCES webhooks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS company_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL,
  company_name TEXT DEFAULT '',
  company_website TEXT DEFAULT '',
  company_logo TEXT DEFAULT '',
  tax_number TEXT DEFAULT '',
  max_team_members INTEGER DEFAULT 5,
  webhook_url TEXT DEFAULT '',
  rate_limit INTEGER DEFAULT 100,
  ip_whitelist TEXT DEFAULT '[]',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Plans configuration
CREATE TABLE IF NOT EXISTS plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  tokens_limit INTEGER NOT NULL,
  api_limit INTEGER NOT NULL,
  price_monthly REAL NOT NULL,
  price_yearly REAL NOT NULL,
  features TEXT DEFAULT '[]',
  is_active INTEGER DEFAULT 1
);

-- Insert default plans
INSERT OR IGNORE INTO plans (id, name, name_ar, tokens_limit, api_limit, price_monthly, price_yearly, features) VALUES
(1, 'Free', 'مجاني', 1000, 5, 0, 0, '["1000 طلب/شهر", "5 APIs", "دعم أساسي", "مستندات API"]'),
(2, 'Starter', 'ابتدائي', 10000, 20, 9.99, 99.99, '["10000 طلب/شهر", "20 API", "دعم البريد", "تحليلات متقدمة", "رالي سبونس 99%"]'),
(3, 'Business', 'تجاري', 100000, 100, 29.99, 299.99, '["100000 طلب/شهر", "100 API", "دعم فوري", "تحليلات متقدمة", "API مخصصة", "ويب هوك", "رالي سبونس 99.9%"]'),
(4, 'Enterprise', 'مؤسسات', 1000000, -1, 99.99, 999.99, '["1,000,000+ طلب/شهر", "غير محدود APIs", "مدير حساب", "تكامل مخصص", "دعم VIP", "جميع الميزات"]');

-- Admin activity log
CREATE TABLE IF NOT EXISTS admin_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT DEFAULT '',
  target_id INTEGER,
  details TEXT DEFAULT '{}',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

-- System settings
CREATE TABLE IF NOT EXISTS system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO system_settings (key, value) VALUES
('site_name', 'API.Arab'),
('site_description', 'أول منصة عربية لتوليد APIs'),
('currency', 'USD'),
('tax_rate', '0.15'),
('maintenance_mode', 'false'),
('default_plan', 'Free'),
('stripe_enabled', 'true'),
('fawry_enabled', 'true'),
('mada_enabled', 'true');

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(key);
CREATE INDEX IF NOT EXISTS idx_api_endpoints_user ON api_endpoints(user_id);
CREATE INDEX IF NOT EXISTS idx_api_endpoints_public ON api_endpoints(is_public);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_token_usage_user ON token_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_token_usage_timestamp ON token_usage(timestamp);
CREATE INDEX IF NOT EXISTS idx_token_usage_country ON token_usage(country);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_webhooks_user ON webhooks(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin ON admin_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_action ON admin_logs(action);
