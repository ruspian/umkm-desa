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

// Isi sebuah kartu promosi. Kartu toko dan kartu admin memakai penggambar yang sama.
export type PromoCardInput = {
  // dua baris judul besar di bagian atas
  headline: [string, string];
  // nama toko atau slogan situs di bawah judul; kosong = tidak ditampilkan
  title: string;
  siteName: string;
  // satu kalimat cara pakai di bawah QR
  steps: string;
  // alamat tanpa "https://", dicetak di bawah QR
  shortUrl: string;
  qr: QrMatrix;
  logoUrl: string | null;
  markUrl: string;
};

const BRAND_MARK_URL = "/brand/asli-sini-logo-256.png";

export const tokoCardInput = (config: {
  name: string;
  siteName: string;
  url: string;
  logoUrl: string | null;
}): PromoCardInput => ({
  headline: ["Pesan online", "di sini"],
  title: config.name,
  siteName: config.siteName,
  steps: "Scan, pilih produk, lalu kirim pesanan.",
  shortUrl: displayUrl(config.url),
  qr: buildQrMatrix(config.url),
  logoUrl: config.logoUrl,
  markUrl: BRAND_MARK_URL,
});

// Kartu untuk pembeli, dipasang admin di tempat umum atau dikirim ke grup warga
export const buyerCardInput = (config: {
  siteName: string;
  slogan: string;
  url: string;
}): PromoCardInput => ({
  headline: ["Belanja produk", "UMKM lokal"],
  title: config.slogan,
  siteName: config.siteName,
  steps: "Scan, pilih produk, lalu kirim pesanan.",
  shortUrl: displayUrl(config.url),
  qr: buildQrMatrix(config.url),
  logoUrl: null,
  markUrl: BRAND_MARK_URL,
});

// Kartu untuk mengajak pemilik usaha membuka toko
export const sellerCardInput = (config: {
  siteName: string;
  url: string;
}): PromoCardInput => ({
  headline: ["Punya usaha?", "Buka toko online"],
  title: "",
  siteName: config.siteName,
  steps: "Scan, daftar, lalu pilih jadi penjual.",
  shortUrl: displayUrl(config.url),
  qr: buildQrMatrix(config.url),
  logoUrl: null,
  markUrl: BRAND_MARK_URL,
});

// Teks siap kirim dari admin untuk pembeli
export const buildBuyerCaptions = (siteName: string, url: string): PromoCaption[] => [
  {
    id: "status",
    label: "Status WhatsApp",
    text: `Cari produk UMKM lokal? Lihat dan pesan langsung dari penjualnya di ${siteName}: ${url}`,
  },
  {
    id: "grup",
    label: "Grup warga",
    text: `Assalamualaikum, bapak ibu. Sekarang produk UMKM di sekitar kita bisa dilihat dan dipesan online lewat ${siteName}. Silakan dicek: ${url}`,
  },
];

// Teks siap kirim dari admin untuk mengajak pemilik usaha
export const buildSellerCaptions = (siteName: string, url: string): PromoCaption[] => [
  {
    id: "ajakan",
    label: "Ajakan ke pemilik usaha",
    text: `Punya warung atau usaha rumahan? Buka toko online di ${siteName}. Pembeli bisa lihat produkmu dan memesan kapan saja, pesanannya tercatat rapi. Daftar gratis di sini: ${url}`,
  },
  {
    id: "grup",
    label: "Grup pelaku UMKM",
    text: `Assalamualaikum, para pelaku usaha. Ada ${siteName}, tempat memajang produk UMKM supaya lebih mudah ditemukan pembeli. Daftarnya gratis, ayo coba: ${url}`,
  },
];
