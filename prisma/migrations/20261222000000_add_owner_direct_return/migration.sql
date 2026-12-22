CREATE TYPE "ReturnMethod" AS ENUM ('ADMIN_HANDOVER', 'OWNER_CONFIRMATION');

ALTER TABLE "ItemRecovery" ADD COLUMN "returnMethod" "ReturnMethod" NOT NULL DEFAULT 'ADMIN_HANDOVER';

CREATE UNIQUE INDEX "ItemRecovery_lostItemId_key" ON "ItemRecovery"("lostItemId");
