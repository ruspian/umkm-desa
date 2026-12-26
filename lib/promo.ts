import qrcode from "qrcode-generator";

// Kotak-kotak QR sebagai baris "1" (gelap) dan "0" (terang). Dibuat di server
// lalu dikirim ke browser, jadi browser tidak perlu memuat library QR.
export type QrMatrix = { size: number; rows: string[] };

// Tingkat koreksi "Q" tahan kotor dan lecet pada stiker yang ditempel di warung
export const buildQrMatrix = (text: string): QrMatrix => {
  const qr = qrcode(0, "Q");
  qr.addData(text);
  qr.make();

  const size = qr.getModuleCount();
  const rows = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => (qr.isDark(row, col) ? "1" : "0")).join(""),
  );

  return { size, rows };
};

// Link pendek toko: /{slug} (halaman toko juga bisa dibuka lewat /seller/{slug})
export const tokoShareUrl = (baseUrl: string, slug: string) =>
  `${baseUrl.replace(/\/+$/, "")}/${slug}`;

// Alamat tanpa "https://", untuk dicetak di kartu
export const displayUrl = (url: string) => url.replace(/^https?:\/\//, "");

export type PromoCaption = { id: string; label: string; text: string };

// Teks siap kirim untuk status, grup, dan pelanggan lama. Dibuat singkat dan
// bernada biasa supaya tidak terbaca seperti iklan.
export const buildPromoCaptions = (name: string, url: string): PromoCaption[] => [
  {
    id: "status",
    label: "Status WhatsApp",
    text: `${name} sekarang bisa dipesan online. Lihat produknya dan pesan lewat link ini: ${url}`,
  },
  {
    id: "grup",
    label: "Grup warga",
    text: `Assalamualaikum, bapak ibu. ${name} sekarang punya toko online. Semua produk bisa dilihat dan dipesan lewat link ini: ${url}`,
  },
  {
    id: "pelanggan",
    label: "Pelanggan lama",
    text: `Halo kak, kalau mau pesan lagi sekarang bisa lewat sini ya: ${url}\nPesanan langsung tercatat dan stoknya jelas.`,
  },
];
