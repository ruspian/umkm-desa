"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/site-settings";

const SiteContext = createContext<SiteSettings>({
  siteName: "UMKM Desa",
  slogan: "",
  adminWa: "",
  isOpenSellerRegistration: true,
  apkUrl: "",
});

export const SiteProvider = ({
  value,
  children,
}: {
  value: SiteSettings;
  children: React.ReactNode;
}) => <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;

// Nama situs dan WhatsApp admin dari pengaturan database, untuk client component
export const useSite = () => useContext(SiteContext);
