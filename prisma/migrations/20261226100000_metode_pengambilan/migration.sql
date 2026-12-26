-- CreateEnum
CREATE TYPE "FulfillmentMethod" AS ENUM ('PICKUP', 'DELIVERY');

-- AlterTable
ALTER TABLE "Toko" ADD COLUMN "fulfillment" "FulfillmentMethod"[] DEFAULT ARRAY['PICKUP']::"FulfillmentMethod"[],
ADD COLUMN "deliveryNote" TEXT;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "fulfillment" "FulfillmentMethod";
