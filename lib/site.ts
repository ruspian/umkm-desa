// Nilai bawaan untuk instance yang baru dipasang. Nama situs dan WhatsApp
// admin yang sebenarnya disimpan di database dan diubah pemilik instance lewat
// Admin > Konfigurasi > Umum (lihat lib/site-settings.ts). Env di sini hanya
// dipakai kalau pengaturan itu belum pernah diisi.
export const DEFAULT_SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "UMKM Desa";

export const DEFAULT_ADMIN_WA = process.env.NEXT_PUBLIC_ADMIN_WA || "";
