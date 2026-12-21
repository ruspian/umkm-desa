import { describe, expect, it } from "vitest";
import { hargaAkhir } from "@/lib/discount";

describe("hargaAkhir", () => {
  it("mengembalikan harga asli tanpa diskon", () => {
    expect(hargaAkhir(10000, 0)).toBe(10000);
    expect(hargaAkhir(10000, null)).toBe(10000);
  });

  it("menghitung diskon persen dan membulatkan ke rupiah", () => {
    expect(hargaAkhir(10000, 10)).toBe(9000);
    expect(hargaAkhir(9999, 15)).toBe(8499);
  });

  it("membatasi diskon antara 0 dan 100 persen", () => {
    expect(hargaAkhir(10000, 150)).toBe(0);
    expect(hargaAkhir(10000, -20)).toBe(10000);
  });
});
