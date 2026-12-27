import { describe, expect, it } from "vitest";
import { REMINDER_DAYS_BEFORE, shouldSendTrialReminder } from "@/lib/trial-reminder";

const now = new Date("2026-12-27T00:00:00Z");
const day = 86_400_000;
const base = { isVerified: true, activeUntil: null, remindedActiveUntil: null };

describe("shouldSendTrialReminder", () => {
  it("belum masuk jendela H-3: belum diingatkan", () => {
    const toko = { ...base, activeUntil: new Date(now.getTime() + 10 * day) };
    expect(shouldSendTrialReminder(toko, now)).toBe(false);
  });

  it("tepat di batas jendela (H-3): diingatkan", () => {
    const toko = {
      ...base,
      activeUntil: new Date(now.getTime() + REMINDER_DAYS_BEFORE * day),
    };
    expect(shouldSendTrialReminder(toko, now)).toBe(true);
  });

  it("besok habis (H-1): diingatkan", () => {
    const toko = { ...base, activeUntil: new Date(now.getTime() + day) };
    expect(shouldSendTrialReminder(toko, now)).toBe(true);
  });

  it("sudah lewat: tidak diingatkan (bukan tugas pengingat ini)", () => {
    const toko = { ...base, activeUntil: new Date(now.getTime() - 1) };
    expect(shouldSendTrialReminder(toko, now)).toBe(false);
  });

  it("sudah pernah diingatkan untuk tanggal yang sama: tidak diulang", () => {
    const activeUntil = new Date(now.getTime() + day);
    const toko = { ...base, activeUntil, remindedActiveUntil: activeUntil };
    expect(shouldSendTrialReminder(toko, now)).toBe(false);
  });

  it("admin memperpanjang (activeUntil berubah): boleh diingatkan lagi", () => {
    const toko = {
      ...base,
      activeUntil: new Date(now.getTime() + day),
      remindedActiveUntil: new Date(now.getTime() - 5 * day),
    };
    expect(shouldSendTrialReminder(toko, now)).toBe(true);
  });

  it("belum diverifikasi: tidak diingatkan", () => {
    const toko = { ...base, isVerified: false, activeUntil: new Date(now.getTime() + day) };
    expect(shouldSendTrialReminder(toko, now)).toBe(false);
  });

  it("tanpa batas waktu (activeUntil null): tidak diingatkan", () => {
    expect(shouldSendTrialReminder(base, now)).toBe(false);
  });
});
