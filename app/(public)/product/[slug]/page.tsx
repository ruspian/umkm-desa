import DetailProductClient from "@/components/DetailProductClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { isTokoActive } from "@/lib/toko-status";
import { hargaAkhir } from "@/lib/discount";
import { formatCurrency } from "@/lib/formatRupiah";
import { getSiteSettings } from "@/lib/site-settings";
import { getBaseUrl } from "@/lib/base-url";
import { buildProductJsonLd, serializeJsonLd } from "@/lib/json-ld";

// Dipakai bersama oleh metadata dan halaman, jadi query hanya jalan sekali per request
const getProduct = cache((slug: string) =>
  prisma.product.findUnique({
    where: { slug },
    include: {
      variants: { orderBy: { createdAt: "asc" } },
      toko: {
        select: {
          id: true,
          logo: true,
          namaToko: true,
          isVerified: true,
          activeUntil: true,
          alamat: true,
          noWhatsapp: true,
          slug: true,
          userId: true,
        },
      },
    },
  }),
);

// Judul, deskripsi dan gambar pratinjau saat link produk dibagikan (WhatsApp, dll)
export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> => {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (
    !product ||
    product.status !== "Approved" ||
    !isTokoActive(product.toko)
  ) {
    return { title: "Produk tidak ditemukan", robots: { index: false } };
  }

  const { siteName } = await getSiteSettings();
  const price = formatCurrency(hargaAkhir(product.price ?? 0, product.discount ?? 0));
  const title = `${product.name} | ${siteName}`;
  const summary = product.description?.replace(/\s+/g, " ").trim().slice(0, 140);
  const description = `${price} dari ${product.toko.namaToko}.${summary ? ` ${summary}` : ""}`;

  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title,
      description,
      images: product.images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product.images,
    },
  };
};

const DetailProduct = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const session = await auth();

  const { slug } = await params;

  const user = session?.user ?? null;

  const product = await getProduct(slug);

  if (!product) {
    return notFound();
  }

  // Produk yang belum disetujui (atau milik toko yang belum/tidak lagi
  // terverifikasi) hanya boleh dilihat pemilik dan admin.
  const canPreview =
    user?.role === "ADMIN" || product.toko.userId === user?.id;

  if (!canPreview && (product.status !== "Approved" || !isTokoActive(product.toko))) {
    return notFound();
  }

  // userId pemilik tidak perlu dikirim ke browser
  const publicToko = { ...product.toko };
  delete (publicToko as { userId?: string }).userId;
  delete (publicToko as { activeUntil?: Date | null }).activeUntil;

  // Data terstruktur hanya untuk halaman yang memang tampil ke publik
  const isPublic = product.status === "Approved" && isTokoActive(product.toko);

  return (
    <>
      {isPublic && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(
              buildProductJsonLd(product, getBaseUrl()),
            ),
          }}
        />
      )}
      <DetailProductClient product={{ ...product, toko: publicToko }} />
    </>
  );
};

export default DetailProduct;
