// fungsi hitung nominal diskon
export const hitungDiscount = (harga: number, discount: number) => {
  return (harga * discount) / 100;
};

// harga akhir setelah diskon (persen), dibulatkan ke rupiah terdekat.
// Dipakai di UI dan di server supaya angkanya selalu sama.
export const hargaAkhir = (harga: number, discount: number | null) => {
  const persen = Math.min(100, Math.max(0, discount ?? 0));
  return Math.round(harga - hitungDiscount(harga, persen));
};
