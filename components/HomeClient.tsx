"use client";

import { SearchX } from "lucide-react";
import KategoriFilter from "@/components/KategoriFilter";
import Hero, { FALLBACK_ITEMS, type HeroItem } from "@/components/home/Hero";
import { ProductCard } from "@/components/home/ProductCard";
import { CategoryMarquee } from "@/components/home/CategoryMarquee";
import { KisahToko, type KisahTokoData } from "@/components/home/KisahToko";
import { BrandMark } from "@/components/brand/BrandMark";
import { HomeProductType } from "@/types/product";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import ProductPagination from "./ProductPagination";
import { NavbarUser } from "@/types/navbar";
import { useState } from "react";
import { toast } from "sonner";
import { BecomeSeller } from "@/lib/action";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";

type HomeTypeProps = {
  featuredProducts: HomeProductType[];
  allProducts: HomeProductType[];
  currentPage: number;
  totalPages: number;
  user: NavbarUser | null;
  kisahToko: KisahTokoData | null;
};

const HomeClient = ({
  featuredProducts,
  allProducts,
  totalPages,
  currentPage,
  user,
  kisahToko,
}: HomeTypeProps) => {
  const { siteName, adminWa, isOpenSellerRegistration } = useSite();
  const [isBecomingSeller, setIsBecomingSeller] = useState(false);
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search");
  const currentCategory = searchParams.get("kategori") || "semua";

  const router = useRouter();

  const isSearching = !!searchQuery;
  const isFiltering = currentCategory !== "semua";

  const handleDaftarPenjual = () => {
    if (!user) {
      router.push("/login");
    } else if (user.role === "USER" && isOpenSellerRegistration) {
      // daftar mandiri: jadi penjual, lalu isi profil toko (menunggu verifikasi admin)
      if (isBecomingSeller) return;
      setIsBecomingSeller(true);

      BecomeSeller()
        .then((res) => {
          if (!res.success) {
            toast.error(res.message);
            setIsBecomingSeller(false);
            return;
          }

          toast.success(res.message);
          // muat ulang penuh agar sesi membaca role baru
          window.location.href = "/toko/profile";
        })
        .catch(() => {
          toast.error("Gagal mendaftar. Coba lagi.");
          setIsBecomingSeller(false);
        });
    } else if (user.role === "USER") {
      if (!adminWa) {
        toast.error("Kontak admin belum diatur. Coba lagi nanti.");
        return;
      }
      window.open(
        buildWaLink(
          adminWa,
          `Halo Admin ${siteName}, saya ${user.name} ingin mendaftar sebagai penjual. Mohon arahannya.`,
        ),
        "_blank",
      );
    } else if (user.role === "PENJUAL") {
      router.push("/toko");
    }
  };

  // Foto produk asli kalau sudah cukup banyak; kalau belum, ilustrasi bawaan
  const photoItems: HeroItem[] = featuredProducts
    .filter((p) => !!p.images)
    .slice(0, 8)
    .map((p) => ({
      key: p.id,
      title: p.name as string,
      subtitle: (p.toko?.namaToko as string) ?? "",
      href: `/product/${p.slug}`,
      image: p.images,
    }));
  const heroItems = photoItems.length >= 5 ? photoItems : FALLBACK_ITEMS;

  const sellerLabel =
    user?.role === "PENJUAL"
      ? "Buka toko saya"
      : user?.role === "ADMIN"
        ? "Buka dashboard"
        : "Daftar jadi penjual";

  const showLanding = !isSearching && !isFiltering;
  // Bento butuh lima produk; kurang dari itu, tampil sebagai kisi biasa
  const bento = featuredProducts.length >= 5;

  return (
    <main className="w-full">
      {showLanding && (
        <>
          <Hero
            items={heroItems}
            sellerLabel={sellerLabel}
            sellerBusy={isBecomingSeller}
            onSellerClick={handleDaftarPenjual}
          />
          <CategoryMarquee />
        </>
      )}

      <div id="produk" className="scroll-mt-20">
        {showLanding && featuredProducts.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 pt-14">
            <div className="mb-7 max-w-xl">
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                Etalase pilihan
              </h2>
              <p className="mt-2 text-muted-foreground">
                Produk terbaru dari penjual yang sudah diverifikasi admin.
              </p>
            </div>
            {bento ? (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:grid-rows-2 lg:gap-5">
                <div className="col-span-2 lg:row-span-2">
                  <ProductCard product={featuredProducts[0]} large isNew />
                </div>
                {featuredProducts.slice(1, 5).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-5">
                {featuredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>
        )}

        <section className="mx-auto max-w-7xl px-4 pt-14 pb-16">
          <div className="mb-5 flex flex-col gap-1">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              {isSearching ? `Hasil pencarian "${searchQuery}"` : "Semua produk"}
            </h2>
            <p className="text-muted-foreground">
              {isFiltering
                ? `Kategori ${currentCategory}`
                : "Cari yang kamu butuhkan, dari makanan sampai kerajinan."}
            </p>
          </div>

          <div className="mb-7">
            <KategoriFilter />
          </div>

          {allProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6 lg:gap-5">
              {allProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="pop-card flex flex-col items-center justify-center rounded-3xl bg-card px-6 py-16 text-center">
              <SearchX size={40} className="mb-4 text-muted-foreground" />
              <p className="text-lg font-bold">Produk tidak ditemukan</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Coba kata kunci lain, atau tampilkan semua produk.
              </p>
              <Link
                href="/"
                className="pop-btn mt-5 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-fixed"
              >
                Tampilkan semua produk
              </Link>
            </div>
          )}

          <ProductPagination totalPages={totalPages} currentPage={currentPage} />
        </section>
      </div>

      {showLanding && kisahToko && <KisahToko toko={kisahToko} />}

      {showLanding && (
        <section id="gabung" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16">
          <div className="pop-card relative overflow-hidden rounded-3xl bg-ink-fixed text-cream">
            <div className="grid items-center gap-8 p-7 sm:p-12 md:grid-cols-[1fr_auto]">
              <div className="max-w-xl">
                <h2 className="text-3xl font-extrabold text-balance sm:text-4xl">
                  Dari dapur desa, langsung ke meja makanmu.
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-cream/75">
                  Punya usaha di rumah? Buka toko di sini. Admin memeriksa tokomu, lalu produkmu
                  tampil di etalase dan pembeli memesan lewat WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={handleDaftarPenjual}
                  disabled={isBecomingSeller}
                  className="pop-btn mt-7 rounded-full border-cream bg-brand-500 px-6 py-3 font-bold text-ink-fixed disabled:opacity-60"
                  style={{ boxShadow: "3px 3px 0 0 #fff8eb" }}
                >
                  {sellerLabel}
                </button>
              </div>
              <BrandMark
                size={190}
                className="hidden -rotate-3 md:block"
              />
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

export default HomeClient;
