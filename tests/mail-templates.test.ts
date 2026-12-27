import { describe, expect, it } from "vitest";
import {
  resetPasswordEmail,
  sellerWelcomeEmail,
  trialReminderEmail,
  verificationEmail,
} from "@/lib/mail-templates";

const key = "k".repeat(8);
const input = {
  siteName: "AsliSini",
  name: "Budi",
  url: `https://asli.test/verifikasi-email?id=${key}`,
};

describe("email templates", () => {
  it("verifikasi: subjek, teks dan HTML memuat link", () => {
    const mail = verificationEmail(input);

    expect(mail.subject).toContain("AsliSini");
    expect(mail.text).toContain(input.url);
    expect(mail.html).toContain(`href="${input.url}"`);
  });

  it("reset: menyebut masa berlaku 1 jam", () => {
    const mail = resetPasswordEmail({
      ...input,
      url: `https://asli.test/reset-password?id=${key}`,
    });

    expect(mail.text).toContain("1 jam");
    expect(mail.html).toContain(`reset-password?id=${key}`);
  });

  it("selamat datang: menyapa dengan nama dan menyebut percaya pada situs", () => {
    const mail = sellerWelcomeEmail({
      ...input,
      tokoUrl: "https://asli.test/toko/profile",
    });

    expect(mail.subject).toContain("AsliSini");
    expect(mail.text).toContain("percaya pada AsliSini");
    expect(mail.html).toContain('href="https://asli.test/toko/profile"');
  });

  it("pengingat masa tenggang: menyebut sisa hari dan link WhatsApp admin", () => {
    const mail = trialReminderEmail({
      ...input,
      daysLeft: 3,
      untilDate: "30 Desember 2026",
      adminWa: "6281234567890",
    });

    expect(mail.subject).toContain("3 hari lagi");
    expect(mail.text).toContain("30 Desember 2026");
    expect(mail.text).toContain("https://wa.me/6281234567890");
  });

  it("pengingat masa tenggang: besok dan tanpa nomor WA admin", () => {
    const mail = trialReminderEmail({
      ...input,
      daysLeft: 1,
      untilDate: "28 Desember 2026",
      adminWa: "",
    });

    expect(mail.subject).toContain("habis besok");
    expect(mail.text).not.toContain("wa.me");
  });

  it("nama dan situs di-escape di HTML supaya tidak menyisipkan tag", () => {
    const mail = verificationEmail({
      ...input,
      name: '<img src=x onerror="alert(1)">',
      siteName: "A&B <b>",
    });

    expect(mail.html).not.toContain("<img");
    expect(mail.html).not.toContain("<b>");
    expect(mail.html).toContain("A&amp;B");
  });
});
