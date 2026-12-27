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

type NoticeInput = {
  siteName: string;
  name: string;
  url: string;
};

// Layout polos tanpa tombol, dipakai untuk email yang isinya informasi,
// bukan ajakan klik satu link aksi (verifikasi/reset).
const noticeLayout = (
  siteName: string,
  heading: string,
  body: string,
  linkLabel: string,
  url: string,
) => `<!doctype html>
<html lang="id"><body style="margin:0;background:#fff8ec;font-family:Arial,Helvetica,sans-serif;color:#1c1917">
<div style="max-width:480px;margin:0 auto;padding:24px">
<p style="font-size:20px;font-weight:bold;margin:0 0 16px">${escapeHtml(siteName)}</p>
<div style="background:#ffffff;border:2px solid #1c1917;border-radius:16px;padding:24px">
<h1 style="font-size:20px;margin:0 0 12px">${escapeHtml(heading)}</h1>
<p style="line-height:1.6;margin:0 0 20px;white-space:pre-line">${body}</p>
<p style="margin:0"><a href="${escapeHtml(url)}" style="color:#f48c26;font-weight:bold;text-decoration:none">${escapeHtml(linkLabel)} &rarr;</a></p>
</div>
</div></body></html>`;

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

export const sellerWelcomeEmail = (
  input: NoticeInput & { tokoUrl: string },
): Omit<MailInput, "to"> => {
  const body = `Halo ${input.name}, terima kasih sudah mau dan percaya pada ${input.siteName}.\n\nSekarang lengkapi dulu profil tokomu (nama, alamat, nomor WhatsApp, dan cara pembeli menerima barang). Setelah itu admin akan memverifikasi tokomu supaya bisa tampil dan mulai dilihat pembeli.`;

  return {
    subject: `Selamat bergabung di ${input.siteName}`,
    text: `${body.replace(/\n\n/g, "\n\n")}\n\nLengkapi profil toko: ${input.tokoUrl}`,
    html: noticeLayout(
      input.siteName,
      "Selamat bergabung!",
      escapeHtml(body),
      "Lengkapi profil toko",
      input.tokoUrl,
    ),
  };
};

export const trialReminderEmail = (
  input: NoticeInput & {
    daysLeft: number;
    untilDate: string;
    adminWa: string;
  },
): Omit<MailInput, "to"> => {
  const hari = input.daysLeft <= 1 ? "besok" : `${input.daysLeft} hari lagi`;
  const whatsapp = input.adminWa
    ? `Hubungi admin lewat WhatsApp untuk perpanjang: https://wa.me/${input.adminWa}`
    : "Hubungi admin untuk perpanjang.";
  const body = `Halo ${input.name}, masa aktif toko ${input.name} di ${input.siteName} akan habis ${hari} (${input.untilDate}).\n\nKalau sudah lewat, toko kamu akan disembunyikan dari pembeli sampai diperpanjang lagi. ${whatsapp}`;

  return {
    subject: `Masa aktif tokomu di ${input.siteName} akan habis ${hari}`,
    text: `${body}\n\nBuka toko: ${input.url}`,
    html: noticeLayout(
      input.siteName,
      "Masa aktif tokomu akan habis",
      escapeHtml(body),
      "Buka halaman toko",
      input.url,
    ),
  };
};
