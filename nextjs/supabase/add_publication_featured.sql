-- Optional native column on publications for pinning papers to Home "01 Highlights".
-- Note: The app also supports storing featured_publication_ids inside profile.oneliner_config
-- automatically when this column has not been migrated yet.
ALTER TABLE publications ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;
