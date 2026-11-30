-- Migration 0001: Initial Christmas Wonderland schema

CREATE TABLE IF NOT EXISTS visitors (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL UNIQUE REFERENCES visitors(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  wish_text TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('approved', 'rejected', 'hidden')),
  report_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wishes_status ON wishes(status);

CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY,
  wish_id TEXT NOT NULL UNIQUE REFERENCES wishes(id) ON DELETE CASCADE,
  gift_style TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gift_openings (
  id TEXT PRIMARY KEY,
  gift_id TEXT NOT NULL UNIQUE REFERENCES gifts(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL UNIQUE REFERENCES visitors(id) ON DELETE CASCADE,
  opened_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  wish_id TEXT NOT NULL REFERENCES wishes(id) ON DELETE CASCADE,
  reporter_visitor_id TEXT NOT NULL REFERENCES visitors(id) ON DELETE CASCADE,
  report_reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (wish_id, reporter_visitor_id)
);

CREATE TABLE IF NOT EXISTS moderation_records (
  id TEXT PRIMARY KEY,
  result TEXT NOT NULL CHECK (result IN ('APPROVED', 'REJECTED')),
  reason_code TEXT,
  created_at TEXT NOT NULL
);
