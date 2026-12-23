import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/site-settings";

// Manifest PWA: membuat situs bisa dipasang ke layar utama dari Chrome,
// dan dipakai juga oleh pembungkus APK (folder mobile/).
const manifest = async (): Promise<MetadataRoute.Manifest> => {
  const { siteName, slogan } = await getSiteSettings();

  return {
    name: siteName,
    short_name: siteName,
    description:
      slogan ||
      "Marketplace UMKM: temukan produk usaha lokal dan pesan langsung lewat WhatsApp.",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff8eb",
    theme_color: "#f28c28",
    icons: [
      { src: "/brand/pwa-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/brand/pwa-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
};

export default manifest;
