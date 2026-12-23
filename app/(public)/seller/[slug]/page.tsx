import ProductListSeller from "@/components/ProductListSeller";
import { auth } from "@/lib/auth";
import { hargaAkhir } from "@/lib/discount";
import { prisma } from "@/lib/prisma";
import { MapPin, Package } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ShareToko from "@/components/ShareToko";
import { getSiteSettings } from "@/lib/site-settings";
import { isTokoActive } from "@/lib/toko-status";

// Judul dan gambar pratinjau saat link toko dibagikan (WhatsApp, dll)
export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> => {
  const { slug } = await params;

  const toko = await prisma.toko.findUnique({
    where: { slug },
    select: {
      namaToko: true,
      deskripsi: true,
      logo: true,
      isVerified: true,
      activeUntil: true,
    },
  });

  if (!toko || !isTokoActive(toko)) return { title: "Toko tidak ditemukan" };

  const { siteName } = await getSiteSettings();
  const title = `${toko.namaToko} | ${siteName}`;
  const description =
    toko.deskripsi?.slice(0, 160) || `Belanja produk ${toko.namaToko}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: toko.logo ? [toko.logo] : [],
    },
  };
};

export default async function TokoProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sParams = await searchParams;

  const page = Math.max(1, Number(sParams?.page) || 1);

  const ITEMS_PER_PAGE = 12;

  const session = await auth();

  const sellerInfo = await prisma.toko.findUnique({
    where: { slug: slug },
    include: {
      products: {
        where: { status: "Approved" },
        select: {
          id: true,
          name: true,
          price: true,
          discount: true,
          images: true,
          slug: true,
        },
        take: ITEMS_PER_PAGE,
        skip: (page - 1) * ITEMS_PER_PAGE,
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: {
          products: { where: { status: "Approved" } },
        },
      },
    },
  });

  if (!sellerInfo) {
    return notFound();
  }

  // toko yang belum terverifikasi hanya terlihat oleh pemiliknya dan admin
  const canPreview =
    session?.user.role === "ADMIN" || sellerInfo.userId === session?.user.id;

  if (!isTokoActive(sellerInfo) && !canPreview) {
    return notFound();
  }

  const seller = {
    name: sellerInfo?.namaToko as string,
    location: sellerInfo?.alamat,
    bio: sellerInfo?.deskripsi,
    image: sellerInfo?.logo ?? null,
    joined: sellerInfo?.createdAt,
    totalProducts: sellerInfo?._count?.products,
  };

  // Olah data produk di dalam map
  const products = sellerInfo?.products.map((product) => {
    const price = product.price ?? 0;
    const discount = product.discount ?? 0;
    const hasDiscount = discount > 0;
    const finalPrice = hargaAkhir(price, discount);

    return {
      id: product.id,
      name: product.name,
      price: price,
      discount: discount as number,
      hasDiscount: hasDiscount,
      finalPrice: finalPrice,
      images: product.images,
      slug: product.slug,
    };
  });

  const totalPage = Math.ceil(seller.totalProducts / ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gray-50 py-16 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          {seller.image ? (
            <Image
              src={seller.image}
              alt={seller.name}
              width={200}
              height={200}
              className="size-32 rounded-3xl border-[1.5px] border-ink object-cover md:size-40"
            />
          ) : (
            <div className="flex size-32 items-center justify-center rounded-3xl border-[1.5px] border-ink bg-brand-100 font-display text-5xl font-extrabold text-brand-700 md:size-40">
              {seller.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 space-y-4">
            <div className="space-y-1">
              <h1 data-reveal className="font-display text-4xl md:text-5xl font-bold text-gray-900">
                {seller.name}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm font-bold text-gray-500">
                <span className="flex items-center gap-1 text-brand-600">
                  <MapPin size={16} /> {seller.location}
                </span>
                <span className="flex items-center gap-1">
                  <Package size={16} /> {seller.totalProducts} Produk
                </span>
              </div>
            </div>
            <p className="max-w-2xl text-gray-500 font-medium">
              &quot;{seller.bio}&quot;
            </p>
            <ShareToko
              slug={sellerInfo.slug}
              name={seller.name}
              className="justify-center md:justify-start"
            />
          </div>
        </div>
      </section>

      <ProductListSeller
        products={products}
        totalPage={totalPage}
        currentPage={page}
      />
    </div>
  );
}
