// Mengisi alamat situs ke halaman offline sebelum APK dibangun.
import { readFileSync, writeFileSync } from "node:fs";

const appUrl = (process.env.APP_URL || "https://umkm-desa-nine.vercel.app").replace(/\/+$/, "");
const file = new URL("../www/offline.html", import.meta.url);
writeFileSync(file, readFileSync(file, "utf8").replaceAll("__APP_URL__", appUrl));
console.log(`Halaman offline mengarah ke ${appUrl}`);
