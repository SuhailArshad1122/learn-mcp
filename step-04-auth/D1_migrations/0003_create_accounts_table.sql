CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  token_type TEXT,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  id_token TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);