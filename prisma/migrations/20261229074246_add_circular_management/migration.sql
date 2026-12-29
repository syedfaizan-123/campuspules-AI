-- CreateEnum
CREATE TYPE "CircularStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'CIRCULAR_PUBLISHED';

-- CreateTable
CREATE TABLE "Circular" (
    "id" TEXT NOT NULL,
    "title" TEXT,
    "message" TEXT,
    "status" "CircularStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Circular_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CircularAttachment" (
    "id" TEXT NOT NULL,
    "circularId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CircularAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CircularRead" (
    "id" TEXT NOT NULL,
    "circularId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CircularRead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Circular_status_publishedAt_idx" ON "Circular"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "Circular_createdById_idx" ON "Circular"("createdById");

-- CreateIndex
CREATE INDEX "Circular_createdAt_idx" ON "Circular"("createdAt");

-- CreateIndex
CREATE INDEX "CircularAttachment_circularId_idx" ON "CircularAttachment"("circularId");

-- CreateIndex
CREATE INDEX "CircularRead_studentId_isRead_idx" ON "CircularRead"("studentId", "isRead");

-- CreateIndex
CREATE UNIQUE INDEX "CircularRead_circularId_studentId_key" ON "CircularRead"("circularId", "studentId");

-- CreateIndex
CREATE INDEX "AdminAuditLog_entityType_entityId_createdAt_idx" ON "AdminAuditLog"("entityType", "entityId", "createdAt");

-- AddForeignKey
ALTER TABLE "Circular" ADD CONSTRAINT "Circular_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CircularAttachment" ADD CONSTRAINT "CircularAttachment_circularId_fkey" FOREIGN KEY ("circularId") REFERENCES "Circular"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CircularRead" ADD CONSTRAINT "CircularRead_circularId_fkey" FOREIGN KEY ("circularId") REFERENCES "Circular"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CircularRead" ADD CONSTRAINT "CircularRead_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
