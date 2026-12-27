-- Dipakai untuk mengingatkan sekali per masa aktif, bukan setiap hari
ALTER TABLE "Toko" ADD COLUMN "remindedActiveUntil" TIMESTAMP(3);
