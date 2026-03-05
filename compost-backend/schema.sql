-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255)  NOT NULL UNIQUE,
  display_name  VARCHAR(100)  NOT NULL,
  avatar_url    TEXT,
  total_points  INTEGER       NOT NULL DEFAULT 0,
  total_weight_kg NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_total_points ON users (total_points DESC);

-- ============================================================
-- COMPOST LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS compost_logs (
  id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_url       TEXT          NOT NULL,          -- S3 / Cloudflare R2 public URL
  image_key       TEXT          NOT NULL UNIQUE,   -- storage object key for deletion
  weight_kg       NUMERIC(6, 2) NOT NULL CHECK (weight_kg > 0 AND weight_kg <= 500),
  points_awarded  INTEGER       NOT NULL DEFAULT 0,
  submitted_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  verified_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_compost_logs_user_id      ON compost_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_compost_logs_submitted_at ON compost_logs (submitted_at DESC);

-- ============================================================
-- VERIFICATION STATUS
-- ============================================================
DO $$ BEGIN
    CREATE TYPE verification_state AS ENUM (
      'pending',
      'verified',
      'rejected',
      'manual_review'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS verification_status (
  id              UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
  log_id          UUID                NOT NULL UNIQUE REFERENCES compost_logs(id) ON DELETE CASCADE,
  state           verification_state  NOT NULL DEFAULT 'pending',
  confidence      NUMERIC(5, 4),      -- e.g. 0.9731 — AI model confidence score
  rejection_reason TEXT,              -- populated if state = 'rejected'
  raw_api_response JSONB,            -- full n8n / vision API payload stored for debugging
  webhook_received_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AUTO-UPDATE updated_at TRIGGER (applies to all tables)
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_compost_logs_updated_at ON compost_logs;
CREATE TRIGGER trg_compost_logs_updated_at
  BEFORE UPDATE ON compost_logs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_verification_status_updated_at ON verification_status;
CREATE TRIGGER trg_verification_status_updated_at
  BEFORE UPDATE ON verification_status
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
