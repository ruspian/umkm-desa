import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getBaseUrl } from "@/lib/base-url";
import { publicTokoWhere } from "@/lib/toko-status";

// Susun ulang paling sering sekali sejam; tidak perlu query di setiap kunjungan bot
export const revalidate = 3600;

const STATIC_PATHS = [
  "",
  "/produk",
  "/mitra",
  "/cara-belanja",
  "/faq",
  "/terms",
  "/privacy",
];

const MAX_URLS = 5000;

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const base = getBaseUrl();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "" || path === "/produk" ? "daily" : "monthly",
    priority: path === "" ? 1 : path === "/produk" ? 0.9 : 0.5,
  }));

  try {
    const tokoWhere = publicTokoWhere();

    const [tokos, products] = await Promise.all([
      prisma.toko.findMany({
        where: tokoWhere,
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: MAX_URLS,
      }),
      prisma.product.findMany({
        where: { status: "Approved", toko: tokoWhere },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: MAX_URLS,
      }),
    ]);

    return [
      ...staticEntries,
      ...tokos.map((t) => ({
        url: `${base}/seller/${t.slug}`,
        lastModified: t.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...products.map((p) => ({
        url: `${base}/product/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch (error) {
    // database tidak terjangkau (mis. saat build): tetap sajikan halaman statis
    console.error("Gagal menyusun sitemap:", error);
    return staticEntries;
  }
};

export default sitemap;
