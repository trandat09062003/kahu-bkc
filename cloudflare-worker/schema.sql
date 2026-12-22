-- Cloudflare D1 Free Tier SQLite Schema (5GB miễn phí, 5M đọc/ngày, 100k ghi/ngày)
CREATE TABLE IF NOT EXISTS components (
  id TEXT PRIMARY KEY,
  part_number TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  package_name TEXT NOT NULL,
  footprint_visual TEXT NOT NULL,
  dimensions_json TEXT NOT NULL,
  specs TEXT NOT NULL,
  formats_json TEXT NOT NULL,
  includes_json TEXT NOT NULL,
  storage_provider TEXT NOT NULL,
  download_url TEXT NOT NULL UNIQUE,
  contributor TEXT NOT NULL,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_components_category ON components(category);
CREATE INDEX IF NOT EXISTS idx_components_created ON components(created_at DESC);

