// Pengingat masa tenggang akan habis (lewat email, dijalankan tugas terjadwal
// harian). Logikanya dipisah dari query database supaya bisa diuji tanpa DB.

export const REMINDER_DAYS_BEFORE = 3;

type Toko = {
  isVerified: boolean;
  activeUntil: Date | null;
  remindedActiveUntil: Date | null;
};

// Toko perlu diingatkan kalau: terverifikasi, punya batas waktu, batas itu
// jatuh dalam beberapa hari ke depan (belum lewat), dan belum pernah
// diingatkan untuk tanggal batas yang sama persis.
export const shouldSendTrialReminder = (
  toko: Toko,
  now = new Date(),
  daysBefore = REMINDER_DAYS_BEFORE,
): boolean => {
  if (!toko.isVerified || !toko.activeUntil) return false;
  if (toko.activeUntil <= now) return false;

  const threshold = new Date(now.getTime() + daysBefore * 86_400_000);
  if (toko.activeUntil > threshold) return false;

  return toko.remindedActiveUntil?.getTime() !== toko.activeUntil.getTime();
};
