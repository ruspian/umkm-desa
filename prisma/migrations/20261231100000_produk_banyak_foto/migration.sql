-- Produk sekarang bisa punya beberapa foto (maksimal 4, dibatasi di validasi
-- aplikasi), bukan cuma satu. Foto lama dipindah jadi elemen pertama array;
-- produk tanpa foto (seharusnya tidak ada) jadi array kosong.
ALTER TABLE "Product"
  ALTER COLUMN "images" TYPE TEXT[]
  USING (CASE WHEN images IS NULL OR images = '' THEN ARRAY[]::TEXT[] ELSE ARRAY[images] END);

ALTER TABLE "Product" ALTER COLUMN "images" SET DEFAULT ARRAY[]::TEXT[];
