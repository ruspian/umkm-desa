import { describe, expect, it } from "vitest";
import {
  COMPRESS_STEPS,
  COMPRESS_TARGET_BYTES,
  compressImage,
  fitWithin,
} from "@/lib/image-compress";

describe("fitWithin", () => {
  it("memperkecil sisi terpanjang dan menjaga proporsi", () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 });
  });

  it("tidak membesarkan gambar yang sudah kecil", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(1600, 1600, 1600)).toEqual({ width: 1600, height: 1600 });
  });

  it("tidak pernah menghasilkan sisi 0", () => {
    expect(fitWithin(10000, 1, 1600)).toEqual({ width: 1600, height: 1 });
  });
});

describe("COMPRESS_STEPS", () => {
  it("kualitas dan skala hanya turun dari satu langkah ke langkah berikutnya", () => {
    for (let i = 1; i < COMPRESS_STEPS.length; i++) {
      expect(COMPRESS_STEPS[i].quality).toBeLessThanOrEqual(
        COMPRESS_STEPS[i - 1].quality,
      );
      expect(COMPRESS_STEPS[i].scale).toBeLessThanOrEqual(
        COMPRESS_STEPS[i - 1].scale,
      );
    }
  });
});

describe("compressImage", () => {
  it("mengembalikan file asli kalau tidak ada DOM (server / browser lama)", async () => {
    const file = new File([new Uint8Array(COMPRESS_TARGET_BYTES * 2)], "a.jpg", {
      type: "image/jpeg",
    });

    expect(await compressImage(file)).toBe(file);
  });
});
