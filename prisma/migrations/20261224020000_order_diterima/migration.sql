-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "receiveToken" TEXT,
ADD COLUMN     "receivedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Order_receiveToken_key" ON "Order"("receiveToken");

-- Pesanan selesai yang sudah ada dianggap sudah diterima supaya peringkat
-- Mitra tidak kembali ke nol saat aturan baru berlaku.
UPDATE "Order" SET "receivedAt" = "createdAt" WHERE "status" = 'COMPLETED';
