import { cache } from "react";
import { prisma } from "./prisma";
import { WEB_CONFIG_ID } from "./config";
import { DEFAULT_ADMIN_WA, DEFAULT_SITE_NAME } from "./site";
import { normalizeWa } from "./wa";

export type SiteSettings = {
  siteName: string;
  slogan: string;
  // nomor WhatsApp admin format 62..., kosong jika belum diisi
  adminWa: string;
  // user biasa boleh mendaftar jadi penjual sendiri
  isOpenSellerRegistration: boolean;
  // link unduh APK, kosong jika belum diatur
  apkUrl: string;
};

// Pengaturan situs per instance. Satu kali baca database per request.
// Kalau database tidak terjangkau (mis. saat build), jatuh ke nilai bawaan.
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const config = await prisma.webConfig.findUnique({
      where: { id: WEB_CONFIG_ID },
      select: {
        siteName: true,
        slogan: true,
        contactWa: true,
        isOpenSellerRegistration: true,
        apkUrl: true,
      },
    });

    return {
      siteName: config?.siteName?.trim() || DEFAULT_SITE_NAME,
      slogan: config?.slogan?.trim() || "",
      adminWa: normalizeWa(config?.contactWa) || normalizeWa(DEFAULT_ADMIN_WA),
      isOpenSellerRegistration: config?.isOpenSellerRegistration ?? true,
      apkUrl: config?.apkUrl?.trim() || "",
    };
  } catch (error) {
    console.error("Gagal membaca pengaturan situs:", error);

    return {
      siteName: DEFAULT_SITE_NAME,
      slogan: "",
      adminWa: normalizeWa(DEFAULT_ADMIN_WA),
      isOpenSellerRegistration: true,
      apkUrl: "",
    };
  }
});
