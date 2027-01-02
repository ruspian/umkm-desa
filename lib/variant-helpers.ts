// Harga & stok "placeholder" yang cuma dipakai di form (sebelum kirim ke
// server) supaya pengecekan price/stock di productSchema tetap lolos saat
// produk pakai varian dan field harga/stok utama dikunci (lihat
// ProductVariantsField). Nilai yang benar-benar dipakai tetap dihitung ulang
// di server dari isi variants (lihat prepareVariants di lib/action.ts).
export const variantPlaceholderPriceStock = (
  variants: { price: number; stock: number }[],
) => {
  if (variants.length === 0) return { price: 500, stock: 0 };

  return {
    price: Math.max(500, Math.min(...variants.map((v) => v.price || 0))),
    stock: variants.reduce((sum, v) => sum + (v.stock || 0), 0),
  };
};
