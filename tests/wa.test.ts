import { describe, expect, it } from "vitest";
import {
  buildOrderMessage,
  buildSellerReplyMessage,
  buildWaLink,
  normalizeWa,
} from "@/lib/wa";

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

describe("buildOrderMessage: cara terima", () => {
  const lines = [{ name: "Kopi", quantity: 1 }];

  it("ambil di warung: satu baris, tanpa alamat", () => {
    expect(buildOrderMessage(lines, "#K3X9A", { method: "PICKUP", address: "diabaikan" })).toBe(
      "Assalamualaikum, saya mau pesan:\n- Kopi x1\n\nCara terima: ambil di warung\n\nKode pesanan: #K3X9A",
    );
  });

  it("diantar: memuat alamat yang sudah dirapikan", () => {
    expect(
      buildOrderMessage(lines, "#K3X9A", { method: "DELIVERY", address: "  Dusun 2, RT 03  " }),
    ).toBe(
      "Assalamualaikum, saya mau pesan:\n- Kopi x1\n\nCara terima: diantar\nAlamat: Dusun 2, RT 03\n\nKode pesanan: #K3X9A",
    );
  });

  it("diantar tanpa alamat: tidak menulis baris alamat kosong", () => {
    expect(buildOrderMessage(lines, undefined, { method: "DELIVERY" })).not.toContain("Alamat:");
  });
});

describe("buildSellerReplyMessage", () => {
  const base = {
    buyerName: "Budi",
    code: "#K3X9A",
    tokoName: "Keripik Bu Sari",
    lines: [{ name: "Keripik Pisang", quantity: 2 }],
    total: "Rp 30.000",
  };

  it("pesanan baru: menyebut kode, barang, total, dan menanyakan pengambilan", () => {
    const text = buildSellerReplyMessage({ ...base, status: "PENDING" });

    expect(text).toContain("Halo Budi");
    expect(text).toContain("#K3X9A");
    expect(text).toContain("- Keripik Pisang x2");
    expect(text).toContain("Rp 30.000");
    expect(text).toContain("diambil atau diantar");
  });

  it("pesanan baru menyesuaikan penutup dengan cara terima yang dipilih", () => {
    const pickup = buildSellerReplyMessage({ ...base, status: "PENDING", fulfillment: "PICKUP" });
    expect(pickup).toContain("diambil di warung");
    expect(pickup).not.toContain("diambil atau diantar");

    const delivery = buildSellerReplyMessage({ ...base, status: "PENDING", fulfillment: "DELIVERY" });
    expect(delivery).toContain("kami antar");
    expect(delivery).not.toContain("diambil atau diantar");
  });

  it("pesanan lama tanpa pilihan tetap menanyakan diambil atau diantar", () => {
    expect(buildSellerReplyMessage({ ...base, status: "PENDING", fulfillment: null })).toContain(
      "diambil atau diantar",
    );
  });

  it("selesai dan batal punya pesan sendiri", () => {
    expect(buildSellerReplyMessage({ ...base, status: "COMPLETED" })).toContain(
      "terima kasih",
    );
    expect(buildSellerReplyMessage({ ...base, status: "CANCELLED" })).toContain(
      "batalkan",
    );
  });

  it("memakai sapaan netral kalau nama pembeli kosong", () => {
    expect(
      buildSellerReplyMessage({ ...base, status: "PENDING", buyerName: null }),
    ).toContain("Halo Kak,");
  });

  it("pesan selesai memuat link konfirmasi hanya kalau ada", () => {
    const withLink = buildSellerReplyMessage({
      ...base,
      status: "COMPLETED",
      receiveUrl: "https://asli.test/terima/abc",
    });
    expect(withLink).toContain("https://asli.test/terima/abc");

    const without = buildSellerReplyMessage({ ...base, status: "COMPLETED" });
    expect(without).not.toContain("terima/");
  });
});
