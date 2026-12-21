import { normalizeWa } from "./wa";

// Branding dan kontak admin dibaca dari environment, jadi satu kode bisa
// dipakai banyak desa tanpa cari-ganti manual. Isi di .env (lihat .env.example).
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "AsliSini";

export const ADMIN_WA = normalizeWa(
  process.env.NEXT_PUBLIC_ADMIN_WA || "6282293308893",
);
