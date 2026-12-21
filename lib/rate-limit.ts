import { prisma } from "./prisma";

// Pembatas percobaan yang disimpan di database, jadi berlaku di semua instance
// (Vercel serverless menjalankan banyak instance dengan memori terpisah).
// Jendela tetap: hitungan dimulai dari percobaan pertama dan kembali ke 0
// setelah windowMs. Kalau database bermasalah, pembatas dilewati (fail-open)
// supaya login tidak ikut mati.

export const isRateLimited = async (key: string, max: number) => {
  try {
    const row = await prisma.rateLimit.findUnique({ where: { key } });

    if (!row) return false;
    if (Number(row.resetAt) <= Date.now()) return false;

    return row.count >= max;
  } catch (error) {
    console.error("Rate limit check gagal:", error);
    return false;
  }
};

export const recordAttempt = async (key: string, windowMs: number) => {
  try {
    const now = BigInt(Date.now());
    const resetAt = now + BigInt(windowMs);

    // Satu statement atomik: aman walau banyak request datang bersamaan
    await prisma.$executeRaw`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, ${resetAt}::bigint)
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "RateLimit"."resetAt" <= ${now}::bigint THEN 1
          ELSE "RateLimit"."count" + 1
        END,
        "resetAt" = CASE
          WHEN "RateLimit"."resetAt" <= ${now}::bigint THEN ${resetAt}::bigint
          ELSE "RateLimit"."resetAt"
        END
    `;

    // Bersihkan baris kedaluwarsa sesekali agar tabel tidak menumpuk
    if (Math.random() < 0.02) {
      await prisma.rateLimit.deleteMany({
        where: { resetAt: { lte: now } },
      });
    }
  } catch (error) {
    console.error("Rate limit catat gagal:", error);
  }
};

export const resetRateLimit = async (key: string) => {
  try {
    await prisma.rateLimit.deleteMany({ where: { key } });
  } catch (error) {
    console.error("Rate limit reset gagal:", error);
  }
};
