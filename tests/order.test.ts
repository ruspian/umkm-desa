import { describe, expect, it } from "vitest";
import {
  ORDER_EXPIRY_MS,
  buyerOrderStatus,
  isOrderExpired,
  orderCode,
  orderExpiryCutoff,
  receiveUrl,
} from "@/lib/order";

describe("orderCode", () => {
  it("memakai 5 karakter terakhir id dengan huruf kapital", () => {
    expect(orderCode("cm9abcdefk3x9a")).toBe("#K3X9A");
  });
});

describe("kedaluwarsa pesanan", () => {
  const now = Date.UTC(2026, 11, 23, 12, 0, 0);

  it("pesanan baru belum kedaluwarsa", () => {
    expect(isOrderExpired(new Date(now - 60_000), now)).toBe(false);
  });

  it("pesanan tepat 2 hari atau lebih sudah kedaluwarsa", () => {
    expect(isOrderExpired(new Date(now - ORDER_EXPIRY_MS), now)).toBe(true);
    expect(isOrderExpired(new Date(now - ORDER_EXPIRY_MS - 1000), now)).toBe(true);
    expect(isOrderExpired(new Date(now - ORDER_EXPIRY_MS + 1000), now)).toBe(false);
  });

  it("batas waktu cocok dengan aturan kedaluwarsa", () => {
    expect(orderExpiryCutoff(now).getTime()).toBe(now - ORDER_EXPIRY_MS);
  });
});

describe("buyerOrderStatus", () => {
  const now = Date.UTC(2026, 11, 23, 12, 0, 0);
  const fresh = new Date(now - 60_000);
  const old = new Date(now - ORDER_EXPIRY_MS - 1000);

  it("pesanan menunggu yang baru tetap menunggu", () => {
    expect(buyerOrderStatus("PENDING", fresh, now)).toBe("PENDING");
  });

  it("pesanan menunggu yang lewat batas dianggap batal otomatis", () => {
    expect(buyerOrderStatus("PENDING", old, now)).toBe("EXPIRED");
  });

  it("pesanan selesai atau batal tidak berubah walau sudah lama", () => {
    expect(buyerOrderStatus("COMPLETED", old, now)).toBe("COMPLETED");
    expect(buyerOrderStatus("CANCELLED", old, now)).toBe("CANCELLED");
  });
});

describe("receiveUrl", () => {
  it("menyusun link konfirmasi tanpa garis miring ganda", () => {
    expect(receiveUrl("https://asli.test/", "abc123")).toBe(
      "https://asli.test/terima/abc123",
    );
    expect(receiveUrl("https://asli.test", "abc123")).toBe(
      "https://asli.test/terima/abc123",
    );
  });
});
