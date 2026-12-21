-- AlterTable
ALTER TABLE "WebConfig" ALTER COLUMN "id" SET DEFAULT 'site_configuration_id';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "buyerId" TEXT,
ADD COLUMN "buyerName" TEXT,
ADD COLUMN "buyerWhatsapp" TEXT;

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_tokoId_fkey";

-- CreateIndex
CREATE INDEX "Product_status_idx" ON "Product"("status");

-- CreateIndex
CREATE INDEX "Order_tokoId_status_idx" ON "Order"("tokoId", "status");

-- CreateIndex
CREATE INDEX "Order_buyerId_idx" ON "Order"("buyerId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_tokoId_fkey" FOREIGN KEY ("tokoId") REFERENCES "Toko"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
