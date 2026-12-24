import { prisma } from "./prisma";

export const WEB_CONFIG_ID = "site_configuration_id";

// Ambil konfigurasi web. Kalau belum pernah disimpan, pakai nilai bawaan.
export const getWebConfig = async () => {
  const config = await prisma.webConfig.findUnique({
    where: { id: WEB_CONFIG_ID },
  });

  return {
    siteName: config?.siteName ?? null,
    slogan: config?.slogan ?? null,
    contactWa: config?.contactWa ?? null,
    isOpenRegistration: config?.isOpenRegistration ?? true,
    isMaintenance: config?.isMaintenance ?? false,
    isOpenSellerRegistration: config?.isOpenSellerRegistration ?? true,
    apkUrl: config?.apkUrl ?? null,
    trialDays: config?.trialDays ?? 0,
    defaultProductLimit: config?.defaultProductLimit ?? null,
  };
};
