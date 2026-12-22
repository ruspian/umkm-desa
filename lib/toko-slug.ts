import slugify from "slugify";

// Nama yang sudah dipakai halaman aplikasi. Slug toko tidak boleh sama dengan
// ini karena alamat toko ada di /nama-toko.
export const RESERVED_SLUGS = new Set([
  "403",
  "admin",
  "api",
  "cara-belanja",
  "faq",
  "keranjang",
  "login",
  "lupa-password",
  "maintenance",
  "privacy",
  "product",
  "produk",
  "register",
  "reset-password",
  "seller",
  "setting",
  "terms",
  "toko",
  "favicon",
  "robots",
  "sitemap",
]);

export const baseTokoSlug = (name: string) => {
  const base = slugify(name, { lower: true, strict: true }).slice(0, 50);
  const clean = base.replace(/^-+|-+$/g, "") || "toko";

  return RESERVED_SLUGS.has(clean) ? `${clean}-umkm` : clean;
};

// Slug bersih dari nama toko. Kalau sudah dipakai, tambahkan angka: nama-2, nama-3, ...
export const uniqueTokoSlug = async (
  name: string,
  exists: (slug: string) => Promise<boolean>,
) => {
  const base = baseTokoSlug(name);

  if (!(await exists(base))) return base;

  for (let i = 2; i <= 50; i++) {
    const candidate = `${base}-${i}`;
    if (!(await exists(candidate))) return candidate;
  }

  // sangat jarang: pakai akhiran acak
  return `${base}-${Math.random().toString(36).slice(2, 8)}`;
};
