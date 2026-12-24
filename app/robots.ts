import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/base-url";

const robots = (): MetadataRoute.Robots => {
  const base = getBaseUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/toko",
        "/api",
        "/setting",
        "/keranjang",
        "/login",
        "/register",
        "/lupa-password",
        "/reset-password",
        "/verifikasi-email",
        "/terima",
        "/maintenance",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
  };
};

export default robots;
