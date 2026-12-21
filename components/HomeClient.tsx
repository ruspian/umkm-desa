"use client";

import { MessageCircle, SearchX, ShieldCheck, Store } from "lucide-react";
import KategoriFilter from "@/components/KategoriFilter";
import Hero, { FALLBACK_ITEMS, type HeroItem } from "@/components/home/Hero";
import { ProductCard } from "@/components/home/ProductCard";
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
};

const HomeClient = ({
  featuredProducts,
  allProducts,
  totalPages,
  currentPage,
  user,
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

  const valueProps = [
    {
      icon: ShieldCheck,
      title: "Penjual diverifikasi",
      desc: "Admin memeriksa setiap toko sebelum produknya tampil di sini.",
    },
    {
      icon: Store,
      title: "Beli dari pembuatnya",
      desc: "Tanpa perantara, jadi harga lebih bersahabat untuk kamu dan untung lebih utuh untuk penjual.",
    },
    {
      icon: MessageCircle,
      title: "Pesan lewat WhatsApp",
      desc: "Isi keranjang, kirim pesanan, lalu sepakati pembayaran langsung dengan penjual.",
    },
  ];

  return (
    <main className="w-full">
      {!isSearching && !isFiltering && (
        <Hero
          items={heroItems}
          sellerLabel={sellerLabel}
          sellerBusy={isBecomingSeller}
          onSellerClick={handleDaftarPenjual}
        />
      )}

      <section id="produk" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-10">
        <KategoriFilter />
      </section>

      {!isSearching && !isFiltering && featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-10">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Baru masuk</h2>
              <p className="mt-1 text-muted-foreground">
                Produk terbaru dari penjual yang sudah diverifikasi.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {isSearching ? `Hasil pencarian "${searchQuery}"` : "Semua produk"}
          </h2>
          <p className="mt-1 text-muted-foreground">
            {isFiltering
              ? `Kategori ${currentCategory}`
              : "Temukan apa yang kamu cari dari desa kami."}
          </p>
        </div>

        {allProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-6">
            {allProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <SearchX size={40} className="mb-4 text-muted-foreground" />
            <p className="font-semibold">Produk tidak ditemukan</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Coba kata kunci lain, atau tampilkan semua produk.
            </p>
            <Link
              href="/"
              className="mt-5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              Tampilkan semua produk
            </Link>
          </div>
        )}

        <ProductPagination totalPages={totalPages} currentPage={currentPage} />
      </section>

      <section className="border-t border-border bg-brand-50/60 dark:bg-brand-950/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-3">
          {valueProps.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-kunyit-100 text-brand-800">
                <Icon size={20} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomeClient;
