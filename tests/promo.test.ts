import { describe, expect, it } from "vitest";
import {
  buildPromoCaptions,
  buildQrMatrix,
  displayUrl,
  tokoShareUrl,
} from "@/lib/promo";
import { wrapLines } from "@/lib/promo-card";

describe("tokoShareUrl", () => {
  it("menyusun link pendek /slug", () => {
    expect(tokoShareUrl("https://aslisini.my.id", "keripik-bu-sari")).toBe(
      "https://aslisini.my.id/keripik-bu-sari",
    );
  });

  it("membuang garis miring di akhir alamat dasar", () => {
    expect(tokoShareUrl("https://aslisini.my.id/", "toko-a")).toBe(
      "https://aslisini.my.id/toko-a",
    );
  });
});

describe("displayUrl", () => {
  it("membuang https:// dan http://", () => {
    expect(displayUrl("https://aslisini.my.id/toko-a")).toBe("aslisini.my.id/toko-a");
    expect(displayUrl("http://localhost:3000/toko-a")).toBe("localhost:3000/toko-a");
  });
});

describe("buildQrMatrix", () => {
  const qr = buildQrMatrix("https://aslisini.my.id/keripik-bu-sari");

  it("menghasilkan matriks persegi berisi 0 dan 1", () => {
    expect(qr.rows).toHaveLength(qr.size);
    for (const row of qr.rows) {
      expect(row).toHaveLength(qr.size);
      expect(row).toMatch(/^[01]+$/);
    }
  });

  it("memuat pola penanda di tiga sudut", () => {
    const edge = "1111111";
    const last = qr.size - 7;

    expect(qr.rows[0].slice(0, 7)).toBe(edge); // kiri atas
    expect(qr.rows[0].slice(last)).toBe(edge); // kanan atas
    expect(qr.rows[qr.size - 1].slice(0, 7)).toBe(edge); // kiri bawah
    // sudut kanan bawah tidak punya penanda
    expect(qr.rows[qr.size - 1].slice(last)).not.toBe(edge);
  });

  it("link yang sama selalu menghasilkan QR yang sama", () => {
    expect(buildQrMatrix("https://aslisini.my.id/a")).toEqual(
      buildQrMatrix("https://aslisini.my.id/a"),
    );
  });

  it("link yang berbeda menghasilkan QR yang berbeda", () => {
    expect(buildQrMatrix("https://aslisini.my.id/a").rows).not.toEqual(
      buildQrMatrix("https://aslisini.my.id/b").rows,
    );
  });
});

describe("buildPromoCaptions", () => {
  const url = "https://aslisini.my.id/keripik-bu-sari";
  const captions = buildPromoCaptions("Keripik Bu Sari", url);

  it("membuat tiga teks dengan id berbeda", () => {
    expect(captions.map((c) => c.id)).toEqual(["status", "grup", "pelanggan"]);
  });

  it("setiap teks memuat nama toko atau link, dan link toko", () => {
    for (const caption of captions) expect(caption.text).toContain(url);
    expect(captions[0].text).toContain("Keripik Bu Sari");
    expect(captions[1].text).toContain("Keripik Bu Sari");
  });
});

describe("wrapLines", () => {
  // setiap huruf dianggap selebar 10 satuan
  const measure = (text: string) => text.length * 10;

  it("tidak memecah teks yang muat", () => {
    expect(wrapLines(measure, "Keripik Bu Sari", 200, 2)).toEqual(["Keripik Bu Sari"]);
  });

  it("memecah di batas kata", () => {
    expect(wrapLines(measure, "Keripik Singkong Bu Sari", 150, 3)).toEqual([
      "Keripik",
      "Singkong Bu",
      "Sari",
    ]);
  });

  it("memotong baris terakhir dengan elipsis kalau melebihi batas baris", () => {
    const lines = wrapLines(measure, "Warung Makan Sederhana Bu Sari Jaya Abadi", 120, 2);

    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
    for (const line of lines) expect(measure(line)).toBeLessThanOrEqual(120);
  });

  it("memotong kata tunggal yang lebih lebar dari kotak", () => {
    const lines = wrapLines(measure, "Supercalifragilistic", 100, 3);

    expect(lines.join("")).toBe("Supercalifragilistic");
    for (const line of lines) expect(measure(line)).toBeLessThanOrEqual(100);
  });

  it("teks kosong tidak menghasilkan baris", () => {
    expect(wrapLines(measure, "   ", 100, 2)).toEqual([]);
  });
});
