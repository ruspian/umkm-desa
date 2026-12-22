import type { Prisma } from "@prisma/client";

// Toko tampil ke publik kalau sudah diverifikasi DAN masa aktifnya belum habis.
// activeUntil null berarti tanpa batas waktu (toko lama tidak terpengaruh).
export const publicTokoWhere = (
  now = new Date(),
): Prisma.TokoWhereInput => ({
  isVerified: true,
  OR: [{ activeUntil: null }, { activeUntil: { gt: now } }],
});

export const isTokoActive = (
  toko: { isVerified: boolean; activeUntil: Date | null },
  now = new Date(),
) => toko.isVerified && (!toko.activeUntil || toko.activeUntil > now);

export const isTokoExpired = (
  toko: { activeUntil: Date | null },
  now = new Date(),
) => !!toko.activeUntil && toko.activeUntil <= now;

// Sisa hari (dibulatkan ke atas). Negatif jika sudah lewat. null = tanpa batas.
export const daysLeft = (activeUntil: Date | null, now = new Date()) =>
  activeUntil
    ? Math.ceil((activeUntil.getTime() - now.getTime()) / 86_400_000)
    : null;

// Batas produk yang berlaku: milik toko, kalau kosong ikut bawaan. null = tanpa batas.
export const effectiveProductLimit = (
  tokoLimit: number | null | undefined,
  defaultLimit: number | null | undefined,
) => tokoLimit ?? defaultLimit ?? null;

// Perpanjang dari tanggal mana yang lebih akhir: sekarang atau masa aktif saat ini
export const extendFrom = (
  activeUntil: Date | null,
  days: number,
  now = new Date(),
) => {
  const base = activeUntil && activeUntil > now ? activeUntil : now;
  return new Date(base.getTime() + days * 86_400_000);
};
