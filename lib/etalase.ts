// Urutan "Pilihan": etalase yang adil untuk semua toko.
//
// Masalah yang dipecahkan: kalau etalase hanya menampilkan produk terbaru, satu
// toko yang mengunggah banyak produk sekaligus menguasai seluruh beranda.
//
// Aturannya:
// 1. Produk dibagi per toko. Putaran pertama memuat satu produk dari setiap toko,
//    putaran kedua produk kedua dari setiap toko, dan seterusnya. Jadi 5 produk
//    pertama selalu dari 5 toko berbeda (selama tokonya cukup banyak).
// 2. Dalam satu putaran, urutan toko diundi berbobot. Bobot lebih tinggi untuk
//    produk yang masih segar, yang sedang diskon, dan toko yang baru bergabung,
//    tetapi tidak ada toko yang dijamin selalu di atas: nasib tiap toko tetap
//    tergantung undian.
// 3. Undian memakai seed yang berganti tiap beberapa jam. Dalam satu jendela
//    waktu semua pengunjung melihat urutan yang sama (halaman tetap stabil dan
//    paginasi tidak acak-acakan), lalu berganti sehingga eksposur bergilir.

export type EtalaseCandidate = {
  id: string;
  tokoId: string;
  createdAt: Date;
  discount: number;
  tokoCreatedAt: Date;
};

const DAY_MS = 24 * 60 * 60 * 1000;
export const ETALASE_WINDOW_MS = 3 * 60 * 60 * 1000;

const FRESH_HALF_LIFE_DAYS = 14;
const NEW_TOKO_DAYS = 30;
const DISCOUNT_BONUS = 0.3;
const NEW_TOKO_BONUS = 0.5;

// Seed berganti tiap ETALASE_WINDOW_MS
export const etalaseSeed = (now = Date.now()) =>
  String(Math.floor(now / ETALASE_WINDOW_MS));

// Bobot 1 sampai sekitar 2,8. Rentangnya sengaja sempit agar undian tetap berperan.
export const exposureWeight = (candidate: EtalaseCandidate, now: number) => {
  const ageDays = Math.max(0, (now - candidate.createdAt.getTime()) / DAY_MS);
  const freshness = 0.5 ** (ageDays / FRESH_HALF_LIFE_DAYS);
  const tokoAgeDays = (now - candidate.tokoCreatedAt.getTime()) / DAY_MS;

  return (
    1 +
    freshness +
    (candidate.discount > 0 ? DISCOUNT_BONUS : 0) +
    (tokoAgeDays <= NEW_TOKO_DAYS ? NEW_TOKO_BONUS : 0)
  );
};

// Angka acak (0,1) yang pasti sama untuk teks yang sama (FNV-1a + mulberry32)
const seededRandom = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let t = (h + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return Math.min(Math.max(value, 1e-9), 1 - 1e-9);
};

// Kunci undian berbobot (Efraimidis-Spirakis): makin kecil makin awal, dan bobot
// besar memperbesar peluang di depan tanpa menjaminnya.
const drawKey = (seed: string, candidate: EtalaseCandidate, weight: number) =>
  -Math.log(seededRandom(`${seed}:${candidate.id}`)) / weight;

export const rankFair = (
  candidates: EtalaseCandidate[],
  { seed = etalaseSeed(), now = Date.now() }: { seed?: string; now?: number } = {},
): string[] => {
  const keyed = candidates.map((candidate) => ({
    id: candidate.id,
    tokoId: candidate.tokoId,
    key: drawKey(seed, candidate, exposureWeight(candidate, now)),
  }));

  // produk di dalam satu toko: kunci terkecil dulu
  const byToko = new Map<string, typeof keyed>();
  for (const item of keyed) {
    const list = byToko.get(item.tokoId) ?? [];
    list.push(item);
    byToko.set(item.tokoId, list);
  }
  for (const list of byToko.values()) list.sort((a, b) => a.key - b.key);

  const ranked: string[] = [];
  const queues = [...byToko.values()];

  for (let round = 0; queues.some((q) => q.length > round); round++) {
    queues
      .filter((q) => q.length > round)
      .map((q) => q[round])
      .sort((a, b) => a.key - b.key || a.id.localeCompare(b.id))
      .forEach((item) => ranked.push(item.id));
  }

  return ranked;
};

// Pilih satu item secara deterministik per seed (mis. toko untuk bagian "kisah")
export const pickSeeded = <T extends { id: string }>(
  items: T[],
  seed = etalaseSeed(),
): T | null => {
  if (items.length === 0) return null;
  return items.reduce((best, item) =>
    seededRandom(`${seed}:pick:${item.id}`) < seededRandom(`${seed}:pick:${best.id}`)
      ? item
      : best,
  );
};
