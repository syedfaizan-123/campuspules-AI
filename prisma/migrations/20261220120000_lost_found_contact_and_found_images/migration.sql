-- Lost item owners can be contacted directly by phone.
ALTER TABLE "LostItem" ADD COLUMN "ownerPhone" TEXT;

-- Found item photos follow the same Postgres-backed storage as lost items.
ALTER TABLE "FoundItem" ADD COLUMN "imageData" BYTEA;
ALTER TABLE "FoundItem" ADD COLUMN "imageMimeType" TEXT;
