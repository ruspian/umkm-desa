import { describe, expect, it } from "vitest";
import { buildOrderMessage, buildWaLink, normalizeWa } from "@/lib/wa";

describe("normalizeWa", () => {
  it.each([
    ["081234567890", "6281234567890"],
    ["0812-3456-7890", "6281234567890"],
    ["+62 812 3456 7890", "6281234567890"],
    ["6281234567890", "6281234567890"],
    ["81234567890", "6281234567890"],
    ["620812345678", "62812345678"],
  ])("%s -> %s", (input, expected) => {
    expect(normalizeWa(input)).toBe(expected);
  });

  it("mengembalikan string kosong untuk input kosong", () => {
    expect(normalizeWa("")).toBe("");
    expect(normalizeWa(null)).toBe("");
    expect(normalizeWa(undefined)).toBe("");
  });
});

describe("buildWaLink", () => {
  it("memakai nomor yang sudah dinormalisasi dan meng-encode pesan", () => {
    expect(buildWaLink("0812345678", "Halo & salam")).toBe(
      "https://wa.me/62812345678?text=Halo%20%26%20salam",
    );
  });
});

describe("buildOrderMessage", () => {
  it("memuat salam, nama barang, dan jumlah, tanpa basa-basi", () => {
    expect(
      buildOrderMessage([
        { name: "Keripik Pisang", quantity: 2 },
        { name: "Kopi Robusta", quantity: 1 },
      ]),
    ).toBe(
      "Assalamualaikum, saya mau pesan:\n- Keripik Pisang x2\n- Kopi Robusta x1",
    );
  });

  it("menaruh kode pesanan di akhir kalau ada", () => {
    expect(buildOrderMessage([{ name: "Kopi", quantity: 1 }], "#K3X9A")).toBe(
      "Assalamualaikum, saya mau pesan:\n- Kopi x1\n\nKode pesanan: #K3X9A",
    );
  });
});
