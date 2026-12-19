-- Phase 3: username-or-email sign-in. Existing accounts are preserved and get a
-- username derived from their email local part (with a numeric suffix on collision).

ALTER TABLE "User" ADD COLUMN "username" TEXT;

DO $$
DECLARE
  account RECORD;
  base TEXT;
  candidate TEXT;
  suffix INTEGER;
BEGIN
  FOR account IN SELECT "id", "email" FROM "User" ORDER BY "createdAt", "id" LOOP
    base := lower(regexp_replace(split_part(account."email", '@', 1), '[^a-zA-Z0-9._-]', '', 'g'));
    IF base IS NULL OR base = '' THEN
      base := 'user';
    END IF;

    candidate := base;
    suffix := 1;
    WHILE EXISTS (SELECT 1 FROM "User" WHERE "username" = candidate) LOOP
      suffix := suffix + 1;
      candidate := base || suffix::text;
    END LOOP;

    UPDATE "User" SET "username" = candidate WHERE "id" = account."id";
  END LOOP;

  UPDATE "User"
  SET "username" = 'user-' || left("id", 12)
  WHERE "username" IS NULL OR "username" = '';
END $$;

ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
