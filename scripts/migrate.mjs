// Menjalankan `prisma migrate deploy` sebelum build, supaya skema database
// selalu sama dengan kode yang sedang di-deploy.
//
// - Hanya jalan di deploy Production Vercel (atau kalau MIGRATE_ON_BUILD=1).
//   Preview dan build lokal dilewati, supaya migrasi dari branch yang belum
//   di-merge tidak menyentuh database production.
// - Memakai koneksi langsung kalau ada (DIRECT_URL atau DATABASE_URL_UNPOOLED).
//   Migrasi lewat koneksi pooler Neon bisa macet karena kunci advisory.
import { spawnSync } from "node:child_process";

const onVercel = !!process.env.VERCEL;
const shouldRun =
  process.env.MIGRATE_ON_BUILD === "1" ||
  (onVercel && process.env.VERCEL_ENV === "production");

if (!shouldRun) {
  console.log("[migrate] dilewati (bukan deploy production)");
  process.exit(0);
}

const directUrl = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED;
const env = { ...process.env };
if (directUrl) env.DATABASE_URL = directUrl;

console.log(
  `[migrate] menjalankan prisma migrate deploy (${directUrl ? "koneksi langsung" : "DATABASE_URL"})`,
);

const result = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  stdio: "inherit",
  env,
  shell: process.platform === "win32",
});

process.exit(result.status ?? 1);
