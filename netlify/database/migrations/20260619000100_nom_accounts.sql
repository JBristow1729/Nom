CREATE TABLE IF NOT EXISTS nom_accounts (
  id TEXT PRIMARY KEY,
  identity_id TEXT UNIQUE,
  identity_email TEXT,
  state JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS nom_accounts_identity_id_idx
  ON nom_accounts (identity_id);
