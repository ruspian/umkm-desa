import type { MailInput } from "./mail";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

type TemplateInput = {
  siteName: string;
  name: string;
  url: string;
};

const layout = (
  siteName: string,
  heading: string,
  intro: string,
  buttonLabel: string,
  url: string,
  outro: string,
) => `<!doctype html>
<html lang="id"><body style="margin:0;background:#fff8ec;font-family:Arial,Helvetica,sans-serif;color:#1c1917">
<div style="max-width:480px;margin:0 auto;padding:24px">
<p style="font-size:20px;font-weight:bold;margin:0 0 16px">${escapeHtml(siteName)}</p>
<div style="background:#ffffff;border:2px solid #1c1917;border-radius:16px;padding:24px">
<h1 style="font-size:20px;margin:0 0 12px">${escapeHtml(heading)}</h1>
<p style="line-height:1.5;margin:0 0 20px">${intro}</p>
<p style="margin:0 0 20px"><a href="${escapeHtml(url)}" style="display:inline-block;background:#f48c26;color:#1c1917;font-weight:bold;text-decoration:none;padding:12px 24px;border-radius:999px;border:2px solid #1c1917">${escapeHtml(buttonLabel)}</a></p>
<p style="font-size:13px;line-height:1.5;color:#57534e;margin:0">Kalau tombol tidak bisa diklik, salin link ini ke browser:<br>${escapeHtml(url)}</p>
</div>
<p style="font-size:12px;color:#57534e;margin:16px 0 0">${outro}</p>
</div></body></html>`;

export const verificationEmail = (
  input: TemplateInput,
): Omit<MailInput, "to"> => ({
  subject: `Verifikasi email akun ${input.siteName}`,
  text: `Halo ${input.name},\n\nTerima kasih sudah mendaftar di ${input.siteName}. Buka link ini untuk memverifikasi email kamu (berlaku 24 jam):\n\n${input.url}\n\nKalau kamu tidak merasa mendaftar, abaikan email ini.`,
  html: layout(
    input.siteName,
    "Verifikasi email kamu",
    `Halo ${escapeHtml(input.name)}, terima kasih sudah mendaftar. Tekan tombol di bawah untuk memverifikasi email. Link berlaku 24 jam.`,
    "Verifikasi email",
    input.url,
    "Kalau kamu tidak merasa mendaftar, abaikan email ini.",
  ),
});

export const resetPasswordEmail = (
  input: TemplateInput,
): Omit<MailInput, "to"> => ({
  subject: `Reset password akun ${input.siteName}`,
  text: `Halo ${input.name},\n\nKami menerima permintaan reset password. Buka link ini untuk membuat password baru (berlaku 1 jam, sekali pakai):\n\n${input.url}\n\nKalau kamu tidak memintanya, abaikan email ini. Password kamu tidak berubah.`,
  html: layout(
    input.siteName,
    "Buat password baru",
    `Halo ${escapeHtml(input.name)}, kami menerima permintaan reset password. Tekan tombol di bawah untuk membuat password baru. Link berlaku 1 jam dan hanya bisa dipakai sekali.`,
    "Buat password baru",
    input.url,
    "Kalau kamu tidak memintanya, abaikan email ini. Password kamu tidak berubah.",
  ),
});
