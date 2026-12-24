import nodemailer from "nodemailer";

// Pengiriman email lewat SMTP (Gmail, hosting, atau layanan SMTP apa pun).
// Diatur lewat variabel lingkungan; kalau belum diisi, fitur yang butuh email
// (verifikasi dan lupa password lewat email) otomatis dimatikan.

const config = () => ({
  host: process.env.SMTP_HOST?.trim(),
  port: Number(process.env.SMTP_PORT) || 587,
  user: process.env.SMTP_USER?.trim(),
  pass: process.env.SMTP_PASS,
  from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim(),
});

export const isMailConfigured = () => {
  const c = config();
  return !!(c.host && c.user && c.pass && c.from);
};

export type MailInput = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

// Mengembalikan true kalau terkirim. Gagal kirim tidak melempar error supaya
// pendaftaran atau permintaan reset tidak ikut gagal; kegagalan dicatat di log.
export const sendMail = async (input: MailInput): Promise<boolean> => {
  const c = config();

  if (!isMailConfigured()) return false;

  try {
    const transporter = nodemailer.createTransport({
      host: c.host,
      port: c.port,
      // port 465 memakai TLS langsung; port lain (587) memakai STARTTLS
      secure: c.port === 465,
      auth: { user: c.user, pass: c.pass },
    });

    await transporter.sendMail({ from: c.from, ...input });
    return true;
  } catch (error) {
    console.error("MAIL_SEND_ERROR:", error);
    return false;
  }
};
