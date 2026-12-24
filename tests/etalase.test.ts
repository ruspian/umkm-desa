import { describe, expect, it } from "vitest";
import { exposureWeight, pickSeeded, rankFair } from "@/lib/etalase";
import type { EtalaseCandidate } from "@/lib/etalase";

const NOW = Date.UTC(2026, 11, 24, 0, 0, 0);
const day = 24 * 60 * 60 * 1000;

const make = (
  id: string,
  tokoId: string,
  overrides: Partial<EtalaseCandidate> = {},
): EtalaseCandidate => ({
  id,
  tokoId,
  createdAt: new Date(NOW - 2 * day),
  discount: 0,
  tokoCreatedAt: new Date(NOW - 200 * day),
  ...overrides,
});

describe("rankFair", () => {
  it("lima produk pertama berasal dari lima toko berbeda", () => {
    // toko A mengunggah 20 produk terbaru, toko B-F masing-masing satu yang lebih lama
    const candidates = [
      ...Array.from({ length: 20 }, (_, i) =>
        make(`a${i}`, "A", { createdAt: new Date(NOW - i * 1000) }),
      ),
      ...["B", "C", "D", "E", "F"].map((t) =>
        make(`${t}1`, t, { createdAt: new Date(NOW - 30 * day) }),
      ),
    ];

    const top = rankFair(candidates, { seed: "s1", now: NOW }).slice(0, 5);
    const tokoOf = new Map(candidates.map((c) => [c.id, c.tokoId]));

    expect(new Set(top.map((id) => tokoOf.get(id))).size).toBe(5);
  });

  it("memuat semua produk tepat sekali", () => {
    const candidates = [
      make("1", "A"),
      make("2", "A"),
      make("3", "B"),
      make("4", "C"),
      make("5", "C"),
    ];
    const ranked = rankFair(candidates, { seed: "x", now: NOW });
    expect([...ranked].sort()).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("urutannya sama untuk seed yang sama dan berubah saat seed berganti", () => {
    const candidates = Array.from({ length: 12 }, (_, i) =>
      make(`p${i}`, `t${i}`),
    );
    const a = rankFair(candidates, { seed: "1", now: NOW });
    const b = rankFair(candidates, { seed: "1", now: NOW });
    const c = rankFair(candidates, { seed: "2", now: NOW });
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it("semua toko bergiliran di posisi pertama pada seed yang berbeda", () => {
    const candidates = ["A", "B", "C", "D"].map((t) => make(`${t}1`, t));
    const firsts = new Set<string>();
    for (let s = 0; s < 200; s++) {
      firsts.add(rankFair(candidates, { seed: String(s), now: NOW })[0]);
    }
    expect(firsts.size).toBe(4);
  });

  it("produk segar lebih sering di depan daripada produk lama, tapi tidak mutlak", () => {
    const candidates = [
      make("baru", "A", { createdAt: new Date(NOW - day / 2) }),
      make("lama", "B", { createdAt: new Date(NOW - 120 * day) }),
    ];
    let baruFirst = 0;
    const runs = 400;
    for (let s = 0; s < runs; s++) {
      if (rankFair(candidates, { seed: String(s), now: NOW })[0] === "baru") baruFirst++;
    }
    expect(baruFirst).toBeGreaterThan(runs * 0.5);
    expect(baruFirst).toBeLessThan(runs);
  });

  it("daftar kosong menghasilkan daftar kosong", () => {
    expect(rankFair([], { seed: "x", now: NOW })).toEqual([]);
  });
});

describe("exposureWeight", () => {
  it("diskon dan toko baru menaikkan bobot, produk lama menurunkannya", () => {
    const base = exposureWeight(make("1", "A"), NOW);
    expect(exposureWeight(make("1", "A", { discount: 10 }), NOW)).toBeGreaterThan(base);
    expect(
      exposureWeight(make("1", "A", { tokoCreatedAt: new Date(NOW - 3 * day) }), NOW),
    ).toBeGreaterThan(base);
    expect(
      exposureWeight(make("1", "A", { createdAt: new Date(NOW - 300 * day) }), NOW),
    ).toBeLessThan(base);
  });

  it("selalu di antara 1 dan 3", () => {
    const w = exposureWeight(
      make("1", "A", {
        createdAt: new Date(NOW),
        discount: 50,
        tokoCreatedAt: new Date(NOW),
      }),
      NOW,
    );
    expect(w).toBeGreaterThanOrEqual(1);
    expect(w).toBeLessThan(3);
  });
});

describe("pickSeeded", () => {
  it("konsisten per seed dan kosong jika tidak ada pilihan", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(pickSeeded(items, "7")).toEqual(pickSeeded(items, "7"));
    expect(pickSeeded([], "7")).toBeNull();
  });
});
