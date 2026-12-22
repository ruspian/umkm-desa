import { describe, expect, it } from "vitest";
import {
  daysLeft,
  effectiveProductLimit,
  extendFrom,
  isTokoActive,
  isTokoExpired,
  publicTokoWhere,
} from "@/lib/toko-status";

const now = new Date("2026-12-21T00:00:00Z");
const day = 86_400_000;

describe("isTokoActive", () => {
  it("toko terverifikasi tanpa batas waktu selalu aktif", () => {
    expect(isTokoActive({ isVerified: true, activeUntil: null }, now)).toBe(true);
  });

  it("belum terverifikasi tidak aktif walau masa aktif ada", () => {
    expect(
      isTokoActive({ isVerified: false, activeUntil: new Date(now.getTime() + day) }, now),
    ).toBe(false);
  });

  it("masa aktif lewat tidak aktif, tepat di batas juga tidak", () => {
    expect(isTokoActive({ isVerified: true, activeUntil: new Date(now.getTime() - 1) }, now)).toBe(false);
    expect(isTokoActive({ isVerified: true, activeUntil: now }, now)).toBe(false);
    expect(isTokoActive({ isVerified: true, activeUntil: new Date(now.getTime() + 1) }, now)).toBe(true);
  });
});

describe("isTokoExpired dan daysLeft", () => {
  it("tanpa batas tidak pernah kedaluwarsa", () => {
    expect(isTokoExpired({ activeUntil: null }, now)).toBe(false);
    expect(daysLeft(null, now)).toBeNull();
  });

  it("menghitung sisa hari dibulatkan ke atas", () => {
    expect(daysLeft(new Date(now.getTime() + 3 * day), now)).toBe(3);
    expect(daysLeft(new Date(now.getTime() + 2.2 * day), now)).toBe(3);
    expect(daysLeft(new Date(now.getTime() - day), now)).toBe(-1);
  });
});

describe("extendFrom", () => {
  it("toko tanpa masa aktif dihitung dari sekarang", () => {
    expect(extendFrom(null, 30, now).getTime()).toBe(now.getTime() + 30 * day);
  });

  it("toko yang masih aktif ditambah dari tanggal akhirnya", () => {
    const end = new Date(now.getTime() + 10 * day);
    expect(extendFrom(end, 30, now).getTime()).toBe(end.getTime() + 30 * day);
  });

  it("toko yang sudah habis dihitung dari sekarang, bukan dari tanggal lama", () => {
    const old = new Date(now.getTime() - 100 * day);
    expect(extendFrom(old, 30, now).getTime()).toBe(now.getTime() + 30 * day);
  });
});

describe("effectiveProductLimit", () => {
  it("batas toko menang atas bawaan", () => {
    expect(effectiveProductLimit(50, 10)).toBe(50);
  });

  it("ikut bawaan jika toko tidak punya batas sendiri", () => {
    expect(effectiveProductLimit(null, 10)).toBe(10);
    expect(effectiveProductLimit(undefined, 10)).toBe(10);
  });

  it("null berarti tanpa batas", () => {
    expect(effectiveProductLimit(null, null)).toBeNull();
  });
});

describe("publicTokoWhere", () => {
  it("mensyaratkan verifikasi dan masa aktif", () => {
    expect(publicTokoWhere(now)).toEqual({
      isVerified: true,
      OR: [{ activeUntil: null }, { activeUntil: { gt: now } }],
    });
  });
});
