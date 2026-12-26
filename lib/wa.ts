import type { Fulfillment } from "./fulfillment";

// Normalisasi nomor WhatsApp ke format internasional tanpa tanda "+"
// (format yang dipakai wa.me). Contoh: "0812-3456-789" -> "628123456789"
export const normalizeWa = (raw: string | null | undefined): string => {
  let digits = (raw ?? "").replace(/\D/g, "");

  if (!digits) return "";

  // "620812..." (salah ketik 62 + 0) -> "62812..."
  if (digits.startsWith("620")) digits = "62" + digits.slice(3);

  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("8")) return "62" + digits;

  return digits;
};

export const buildWaLink = (phone: string, message?: string): string => {
  const base = `https://wa.me/${normalizeWa(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};

// Link bagikan ke WhatsApp tanpa nomor tujuan (pengguna memilih kontaknya sendiri)
export const buildWaShareLink = (message: string): string =>
  `https://wa.me/?text=${encodeURIComponent(message)}`;

export type OrderLine = { name: string; quantity: number };

export type ReceiveChoice = {
  method: Fulfillment;
  // alamat antar, hanya dipakai kalau method DELIVERY
  address?: string;
};

// Baris cara terima di pesan pembeli. Alamat tidak disimpan di database, jadi
// pesan WhatsApp inilah satu-satunya tempat penjual mendapat alamatnya.
const receiveLines = (receive?: ReceiveChoice): string => {
  if (!receive) return "";

  if (receive.method === "PICKUP") return "\n\nCara terima: ambil di warung";

  const address = receive.address?.trim();
  return address
    ? `\n\nCara terima: diantar\nAlamat: ${address}`
    : "\n\nCara terima: diantar";
};

// Pesan pesanan yang langsung ke inti: salam, barang, jumlah, cara terima. Kode
// pesanan (kalau ada) ditaruh di akhir supaya penjual bisa mencocokkannya.
export const buildOrderMessage = (
  lines: OrderLine[],
  code?: string,
  receive?: ReceiveChoice,
): string => {
  const rows = lines.map((l) => `- ${l.name} x${l.quantity}`).join("\n");
  const tail = code ? `\n\nKode pesanan: ${code}` : "";
  return `Assalamualaikum, saya mau pesan:\n${rows}${receiveLines(receive)}${tail}`;
};

export type SellerReplyStatus = "PENDING" | "COMPLETED" | "CANCELLED";

// Pesan pembuka penjual ke pembeli, sesuai status pesanan. Penjual tinggal
// menekan kirim, tidak perlu mengetik dari nol.
export const buildSellerReplyMessage = (input: {
  status: SellerReplyStatus;
  buyerName?: string | null;
  code: string;
  tokoName: string;
  lines: OrderLine[];
  total: string;
  // link konfirmasi diterima, ikut dikirim di pesan pesanan selesai
  receiveUrl?: string | null;
  // cara terima yang dipilih pembeli (kosong untuk pesanan lama)
  fulfillment?: Fulfillment | null;
}): string => {
  const name = input.buyerName?.trim() || "Kak";
  const rows = input.lines.map((l) => `- ${l.name} x${l.quantity}`).join("\n");

  if (input.status === "COMPLETED") {
    const confirm = input.receiveUrl
      ? `\n\nKalau barangnya sudah sampai, mohon konfirmasi di sini ya: ${input.receiveUrl}`
      : "";
    return `Halo ${name}, terima kasih sudah belanja di ${input.tokoName}. Pesanan ${input.code} sudah kami proses.${confirm}\n\nKalau ada kendala, kabari kami ya.`;
  }

  if (input.status === "CANCELLED") {
    return `Halo ${name}, mohon maaf pesanan ${input.code} di ${input.tokoName} kami batalkan. Silakan hubungi kami kalau mau memesan lagi.`;
  }

  const closing =
    input.fulfillment === "PICKUP"
      ? "Barangnya bisa diambil di warung kami. Kabari kalau mau datang ya."
      : input.fulfillment === "DELIVERY"
        ? "Barangnya kami antar ke alamat yang kamu kirim. Kalau alamatnya belum lengkap, kirim ulang ya."
        : "Mau diambil atau diantar?";

  return `Halo ${name}, pesanan ${input.code} di ${input.tokoName} sudah kami terima:\n${rows}\n\nTotal ${input.total}. ${closing}`;
};
