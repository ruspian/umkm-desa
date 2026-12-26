// Cara pembeli menerima barang. Nilainya sama dengan enum FulfillmentMethod di
// database, tapi ditulis di sini supaya komponen client tidak perlu mengimpor
// Prisma.
export const FULFILLMENT_METHODS = ["PICKUP", "DELIVERY"] as const;

export type Fulfillment = (typeof FULFILLMENT_METHODS)[number];

export const FULFILLMENT_LABEL: Record<Fulfillment, string> = {
  PICKUP: "Ambil di warung",
  DELIVERY: "Diantar",
};

// Penjelasan singkat untuk penjual (form profil) dan pembeli (keranjang)
export const FULFILLMENT_HINT: Record<Fulfillment, string> = {
  PICKUP: "Pembeli datang dan mengambil sendiri di warung.",
  DELIVERY: "Penjual mengantar barang ke alamat pembeli.",
};

export const DEFAULT_FULFILLMENT: Fulfillment[] = ["PICKUP"];

const isFulfillment = (value: unknown): value is Fulfillment =>
  FULFILLMENT_METHODS.some((method) => method === value);

// Buang nilai asing dan duplikat, urutkan tetap. Kosong dianggap hanya ambil di
// warung, cara yang tidak menjanjikan pengantaran.
export const normalizeFulfillment = (value: unknown): Fulfillment[] => {
  const list = Array.isArray(value) ? value : [];
  const methods = FULFILLMENT_METHODS.filter((method) => list.includes(method));
  return methods.length > 0 ? methods : [...DEFAULT_FULFILLMENT];
};

export const parseFulfillment = (value: unknown): Fulfillment | null =>
  isFulfillment(value) ? value : null;

export type FulfillmentChoice =
  | { ok: true; method: Fulfillment }
  | { ok: false; message: string };

// Tentukan cara terima untuk satu pesanan. Kalau pembeli tidak memilih dan toko
// hanya melayani satu cara, itu yang dipakai. Ini juga menjaga pesanan dari
// halaman lama yang belum mengirim pilihan, misalnya saat dua server berjalan
// dengan versi berbeda.
export const chooseFulfillment = (
  offered: unknown,
  chosen?: Fulfillment | null,
): FulfillmentChoice => {
  const methods = normalizeFulfillment(offered);

  if (chosen) {
    if (methods.includes(chosen)) return { ok: true, method: chosen };

    return {
      ok: false,
      message:
        chosen === "DELIVERY"
          ? "Toko ini tidak melayani pengantaran. Pilih ambil di warung."
          : "Toko ini hanya melayani pengantaran. Pilih diantar.",
    };
  }

  if (methods.length === 1) return { ok: true, method: methods[0] };

  return {
    ok: false,
    message: "Pilih cara terima barang: ambil di warung atau diantar.",
  };
};

// Cara terima yang berlaku di keranjang: satu-satunya yang dilayani toko, atau
// pilihan pembeli kalau toko melayani dua-duanya. null = belum dipilih.
export const pickFulfillment = (
  offered: Fulfillment[],
  selected: Fulfillment | null,
): Fulfillment | null => {
  if (offered.length === 1) return offered[0];
  return selected && offered.includes(selected) ? selected : null;
};
