// Aturan pesanan yang dipakai server dan tampilan.

// Pesanan yang tidak diproses penjual dalam waktu ini dibatalkan otomatis
export const ORDER_EXPIRY_MS = 2 * 24 * 60 * 60 * 1000;

// Satu pembeli hanya boleh punya sekian pesanan menunggu di satu toko
export const MAX_PENDING_PER_BUYER = 3;

// Batas membuat pesanan per jam (per IP dan per nomor WhatsApp pembeli)
export const ORDER_WINDOW_MS = 60 * 60 * 1000;
export const ORDER_MAX_PER_IP = 10;
export const ORDER_MAX_PER_WA = 6;

export const orderExpiryCutoff = (now = Date.now()) =>
  new Date(now - ORDER_EXPIRY_MS);

export const isOrderExpired = (createdAt: Date | string, now = Date.now()) =>
  new Date(createdAt).getTime() <= now - ORDER_EXPIRY_MS;

// Kode pendek yang dicetak di pesan WhatsApp dan di dashboard penjual,
// supaya chat bisa dicocokkan dengan pesanan. Contoh: #K3X9A
export const orderCode = (id: string) => `#${id.slice(-5).toUpperCase()}`;

export type BuyerOrderStatus = "PENDING" | "COMPLETED" | "CANCELLED" | "EXPIRED";

// Status yang dilihat pembeli. Pesanan menunggu yang sudah lewat batas waktu
// dianggap batal otomatis, meski barisnya belum sempat diperbarui di database.
export const buyerOrderStatus = (
  status: "PENDING" | "COMPLETED" | "CANCELLED",
  createdAt: Date | string,
  now = Date.now(),
): BuyerOrderStatus =>
  status === "PENDING" && isOrderExpired(createdAt, now) ? "EXPIRED" : status;

// Link konfirmasi "barang sudah diterima" yang dikirim penjual ke pembeli
export const receiveUrl = (baseUrl: string, token: string) =>
  `${baseUrl.replace(/\/+$/, "")}/terima/${token}`;
