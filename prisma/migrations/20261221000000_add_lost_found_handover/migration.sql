ALTER TABLE "ItemRecovery" ADD COLUMN "departmentName" TEXT;

CREATE UNIQUE INDEX "ItemRecovery_foundItemId_lostItemId_key" ON "ItemRecovery"("foundItemId", "lostItemId");
