import { describe, expect, it } from "vitest";
import { resetPasswordEmail, verificationEmail } from "@/lib/mail-templates";

const input = {
  siteName: "AsliSini",
  name: "Budi",
  url: "https://asli.test/verifikasi-email?token=abc",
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
      url: "https://asli.test/reset-password?token=abc",
    });

    expect(mail.text).toContain("1 jam");
    expect(mail.html).toContain("reset-password?token=abc");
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
