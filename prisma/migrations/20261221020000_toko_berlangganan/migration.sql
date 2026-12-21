-- AlterTable
ALTER TABLE "Toko" ADD COLUMN "activeUntil" TIMESTAMP(3),
ADD COLUMN "productLimit" INTEGER;

-- AlterTable
ALTER TABLE "WebConfig" ADD COLUMN "isOpenSellerRegistration" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "trialDays" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "defaultProductLimit" INTEGER;
