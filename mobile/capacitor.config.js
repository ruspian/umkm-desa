// Pembungkus Android: APK hanya membuka situs produksi, jadi semua fitur dan
// pembaruan datang dari situs. Nilai bisa diganti lewat env saat build, supaya
// satu kode bisa dibuat APK-nya untuk instance yang berbeda.
const appUrl = (process.env.APP_URL || "https://umkm-desa-nine.vercel.app").replace(/\/+$/, "");

module.exports = {
  appId: process.env.APP_ID || "com.asli.sini",
  appName: process.env.APP_NAME || "AsliSini",
  webDir: "www",
  backgroundColor: "#fff8eb",
  server: {
    url: appUrl,
    cleartext: false,
    // halaman lokal yang tampil kalau HP tidak punya koneksi
    errorPath: "offline.html",
  },
  android: {
    allowMixedContent: false,
  },
};
