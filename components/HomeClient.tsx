"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/home/Hero";
import { ProductCard } from "@/components/home/ProductCard";
import { KisahToko, type KisahTokoData } from "@/components/home/KisahToko";
import { BrandMark } from "@/components/brand/BrandMark";
import { useSellerAction } from "@/components/home/useSellerAction";
import type { HomeProductType } from "@/types/product";
import type { NavbarUser } from "@/types/navbar";

type HomeTypeProps = {
  featuredProducts: HomeProductType[];
  user: NavbarUser | null;
  kisahToko: KisahTokoData | null;
};

const HomeClient = ({ featuredProducts, user, kisahToko }: HomeTypeProps) => {
  const seller = useSellerAction(user);

  // Bento butuh lima produk; kurang dari itu, tampil sebagai kisi biasa
  const bento = featuredProducts.length >= 5;

  return (
    <main className="w-full">
      <Hero
        sellerLabel={seller.label}
        sellerBusy={seller.busy}
        onSellerClick={seller.onClick}
      />

      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-4">
          <div data-reveal className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
                Etalase pilihan
              </h2>
              <p className="mt-2 text-muted-foreground">
                Produk terbaru dari penjual yang sudah diverifikasi admin.
              </p>
            </div>
            <Link
              href="/produk"
              className="pop-btn inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              Lihat semua produk
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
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

      {kisahToko && <KisahToko toko={kisahToko} />}

      <section id="gabung" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14">
        <div data-reveal className="pop-card relative overflow-hidden rounded-3xl bg-ink-fixed text-cream">
          <div className="grid items-center gap-8 p-7 sm:p-12 md:grid-cols-[1fr_auto]">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-extrabold text-balance sm:text-4xl">
                Dari tangan pembuatnya, langsung ke tanganmu.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-cream/75">
                Punya usaha di rumah? Buka toko di sini. Admin memeriksa
                tokomu, lalu produkmu tampil di etalase dan pembeli memesan
                lewat WhatsApp.
              </p>
              <button
                type="button"
                onClick={seller.onClick}
                disabled={seller.busy}
                className="pop-btn mt-7 rounded-full border-cream bg-brand-500 px-6 py-3 font-bold text-ink-fixed disabled:opacity-60"
                style={{ boxShadow: "3px 3px 0 0 #fff8eb" }}
              >
                {seller.label}
              </button>
            </div>
            <BrandMark size={190} className="hidden -rotate-3 md:block" />
          </div>
        </div>
      </section>
    </main>
  );
};

export default HomeClient;
