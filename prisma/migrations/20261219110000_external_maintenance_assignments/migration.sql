-- Additive migration: external maintenance assignees alongside internal staff.
-- Existing rows default to INTERNAL and keep their staffId/staff relation.

-- CreateEnum
CREATE TYPE "AssigneeType" AS ENUM ('INTERNAL', 'EXTERNAL');

-- AlterTable
ALTER TABLE "MaintenanceAssignment"
    ADD COLUMN "assigneeType" "AssigneeType" NOT NULL DEFAULT 'INTERNAL',
    ADD COLUMN "externalName" TEXT,
    ADD COLUMN "externalPhone" TEXT,
    ADD COLUMN "externalEmail" TEXT,
    ADD COLUMN "externalOrganization" TEXT,
    ALTER COLUMN "staffId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "MaintenanceAssignment_assigneeType_status_idx" ON "MaintenanceAssignment"("assigneeType", "status");
