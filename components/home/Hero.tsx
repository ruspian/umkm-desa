"use client";

import { ArrowDown, BadgeCheck, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { animate, createScope, createTimeline, spring, stagger } from "animejs";
import { FoodArt, type FoodArtKey } from "@/components/home/FoodArt";

export type HeroItem = {
  key: string;
  title: string;
  subtitle: string;
  href: string;
  // foto produk asli (Cloudinary). Kosong = pakai ilustrasi.
  image?: string;
  art?: FoodArtKey;
};

// Ilustrasi cadangan untuk situs yang produknya belum banyak
export const FALLBACK_ITEMS: HeroItem[] = [
  { key: "tumpeng", title: "Nasi kuning", subtitle: "Lauk komplit", href: "/?search=nasi", art: "tumpeng" },
  { key: "sambal", title: "Sambal ulek", subtitle: "Pedas segar", href: "/?search=sambal", art: "sambal" },
  { key: "kopi", title: "Kopi tubruk", subtitle: "Sangrai lokal", href: "/?search=kopi", art: "kopi" },
  { key: "keripik", title: "Keripik pisang", subtitle: "Renyah, gurih", href: "/?search=keripik", art: "keripik" },
  { key: "tempe", title: "Tempe daun", subtitle: "Fermentasi alami", href: "/?search=tempe", art: "tempe" },
  { key: "jamu", title: "Jamu kunyit", subtitle: "Resep turun-temurun", href: "/?search=jamu", art: "jamu" },
];

const TONES = ["bg-brand-200", "bg-cabai-100", "bg-crust"];

// Tiga kartu bertumpuk seperti stiker di atas piringan oranye
const POSITIONS = [
  "left-[4%] top-[3%] w-[42%] -rotate-3 z-10",
  "right-[4%] top-[14%] w-[40%] rotate-3 z-10",
  "left-[17%] bottom-0 w-[36%] rotate-1 z-20",
];

const HEADLINE = "Usaha di rumah, pembelinya di mana-mana.";

type HeroProps = {
  items: HeroItem[];
  sellerLabel: string;
  sellerBusy: boolean;
  onSellerClick: () => void;
};

const Hero = ({ items, sellerLabel, sellerBusy, onSellerClick }: HeroProps) => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Orang yang mematikan animasi di perangkatnya melihat halaman statis
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let floatAnim: ReturnType<typeof animate> | null = null;

    // Pegas dan mengambang berhenti saat hero sudah keluar dari layar
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) floatAnim?.play();
      else floatAnim?.pause();
    });
    observer.observe(root);

    const scope = createScope({ root }).add(() => {
      // Satu adegan pembuka: judul naik per kata, lalu makanan masuk dengan pegas
      createTimeline({ defaults: { ease: "outExpo" } })
        .add("[data-anim='word']", {
          translateY: ["105%", "0%"],
          opacity: [0, 1],
          duration: 900,
          delay: stagger(60),
        })
        .add(
          "[data-anim='fade']",
          {
            translateY: [14, 0],
            opacity: [0, 1],
            duration: 700,
            delay: stagger(90),
          },
          "-=600",
        )
        .add(
          "[data-anim='card']",
          {
            translateY: [40, 0],
            scale: [0.92, 1],
            opacity: [0, 1],
            ease: spring({ mass: 1, stiffness: 80, damping: 12 }),
            delay: stagger(120),
          },
          "-=900",
        )
        .then(() => {
          if (cancelled) return;
          // Setelah masuk, tiap kartu mengambang pelan dengan fase berbeda
          floatAnim = animate("[data-anim='float']", {
            translateY: [-6, 6],
            rotate: [-1.5, 1.5],
            duration: 3200,
            alternate: true,
            loop: true,
            ease: "inOutSine",
            delay: stagger(400),
          });
        });
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      floatAnim?.revert();
      scope.revert();
    };
  }, [items]);

  return (
    <section
      ref={rootRef}
      className="hero-anim relative isolate overflow-hidden border-b-[1.5px] border-ink bg-background"
    >
      {/* Titik-titik halus seperti kertas cetak */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(var(--ink) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="grid items-center gap-10 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8 lg:py-16">
        <div className="px-4 lg:pl-[max(1rem,calc((100vw-80rem)/2+1rem))] lg:pr-4">
          <h1 className="font-display text-[2.5rem] leading-[1.04] font-extrabold tracking-tight text-balance sm:text-[3.2rem] lg:text-[3.3rem] xl:text-[3.8rem]">
            {HEADLINE.split(" ").map((word, i) => (
              <span
                key={i}
                className="inline-block overflow-hidden pb-[0.14em] align-bottom"
              >
                <span data-anim="word" className="inline-block">
                  {word}
                </span>
                {"\u00a0"}
              </span>
            ))}
          </h1>

          <p
            data-anim="fade"
            className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground"
          >
            Jajanan, kopi, dan hasil kebun dari UMKM sekitarmu. Pilih, pesan
            lewat WhatsApp, selesai.
          </p>

          <div data-anim="fade" className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#produk"
              className="pop-btn inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              Lihat produk
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onSellerClick}
              disabled={sellerBusy}
              className="pop-btn inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
            >
              {sellerLabel}
            </button>
          </div>

          <ul
            data-anim="fade"
            className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
          >
            <li className="flex items-center gap-2">
              <BadgeCheck size={16} className="text-brand-600" aria-hidden="true" />
              Penjual diverifikasi admin
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle size={16} className="text-brand-600" aria-hidden="true" />
              Pesan lewat WhatsApp
            </li>
          </ul>
        </div>

        <div className="px-6 lg:pr-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div className="relative mx-auto aspect-square w-full max-w-[36rem]">
            {/* Piringan datar di belakang kartu */}
            <div
              aria-hidden="true"
              className="absolute inset-[7%] rounded-full border-[1.5px] border-ink bg-brand-300"
            />
            {items.slice(0, 3).map((item, i) => (
              <Link
                key={item.key}
                href={item.href}
                data-anim="card"
                className={`group absolute aspect-[4/5] ${POSITIONS[i]}`}
              >
                <div
                  data-anim="float"
                  className="pop-card flex h-full flex-col overflow-hidden rounded-2xl bg-card"
                >
                  <div
                    className={`relative flex-1 overflow-hidden ${item.image ? "bg-crust" : TONES[i % TONES.length]}`}
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(min-width:1024px) 270px, 45vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-110 group-hover:rotate-2"
                      />
                    ) : (
                      item.art && (
                        <FoodArt
                          name={item.art}
                          className="absolute inset-0 m-auto w-[90%] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-2"
                        />
                      )
                    )}
                  </div>
                  <div className="border-t-[1.5px] border-ink bg-card px-2.5 py-2 text-foreground">
                    <p className="truncate font-display text-sm leading-tight font-bold sm:text-base">
                      {item.title}
                    </p>
                    <p className="truncate text-[0.7rem] text-muted-foreground sm:text-xs">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
