-- Store new uploads in Postgres because Vercel Functions have a read-only filesystem.
-- Existing rows keep their disk-backed image URLs and stay readable through the legacy fallback.
ALTER TABLE "IssueImage" ADD COLUMN "data" BYTEA;

ALTER TABLE "LostItem"
ADD COLUMN "imageData" BYTEA,
ADD COLUMN "imageMimeType" TEXT;
