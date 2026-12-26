-- Sesi yang dibuat sebelum password diganti tidak berlaku lagi
ALTER TABLE "User" ADD COLUMN "passwordChangedAt" TIMESTAMP(3);
