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

const TONES = ["bg-brand-200", "bg-cabai-100", "bg-crust", "bg-brand-100"];

const TILTS = ["-rotate-2", "rotate-1", "rotate-2", "-rotate-1"];

const HEADLINE = "Dari dapur desa, langsung ke meja makanmu.";

type HeroProps = {
  items: HeroItem[];
  sellerLabel: string;
  sellerBusy: boolean;
  onSellerClick: () => void;
};

const Hero = ({ items, sellerLabel, sellerBusy, onSellerClick }: HeroProps) => {
  const rootRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const strip = stripRef.current;
    if (!root || !strip) return;

    // Orang yang mematikan animasi di perangkatnya melihat halaman statis
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let driftAnim: ReturnType<typeof animate> | null = null;
    let resumeTimer: ReturnType<typeof setTimeout> | undefined;
    let visible = true;
    let paused = false;
    let direction: 1 | -1 = 1;
    const position = { x: strip.scrollLeft };

    const startDrift = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      if (max <= 8 || paused || !visible) return;

      position.x = strip.scrollLeft;
      const target = direction === 1 ? max : 0;
      const distance = Math.abs(target - position.x);
      if (distance < 4) {
        direction = direction === 1 ? -1 : 1;
        resumeTimer = setTimeout(startDrift, 900);
        return;
      }

      driftAnim = animate(position, {
        x: target,
        duration: distance * 32,
        ease: "inOutSine",
        onUpdate: () => {
          strip.scrollLeft = position.x;
        },
        onComplete: () => {
          direction = direction === 1 ? -1 : 1;
          resumeTimer = setTimeout(startDrift, 900);
        },
      });
    };

    const stopDrift = () => {
      driftAnim?.pause();
      driftAnim = null;
      clearTimeout(resumeTimer);
    };

    // Berhenti begitu pengunjung menyentuh strip, lanjut lagi setelah diam sebentar
    const onInteract = () => {
      paused = true;
      stopDrift();
    };
    const onRelease = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        paused = false;
        startDrift();
      }, 3500);
    };

    const interactEvents = ["pointerdown", "wheel", "touchstart", "focusin"] as const;
    interactEvents.forEach((e) =>
      strip.addEventListener(e, onInteract, { passive: true }),
    );
    strip.addEventListener("pointerenter", onInteract);
    strip.addEventListener("pointerleave", onRelease);
    strip.addEventListener("pointerup", onRelease);
    strip.addEventListener("touchend", onRelease, { passive: true });
    strip.addEventListener("focusout", onRelease);

    // Tidak menggeser saat hero sudah keluar dari layar
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        stopDrift();
        floatAnim?.pause();
      } else {
        floatAnim?.play();
        if (!paused) startDrift();
      }
    });
    observer.observe(root);

    let cancelled = false;
    let floatAnim: ReturnType<typeof animate> | null = null;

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
          startDrift();
        });
    });

    return () => {
      cancelled = true;
      floatAnim?.revert();
      scope.revert();
      stopDrift();
      observer.disconnect();
      interactEvents.forEach((e) => strip.removeEventListener(e, onInteract));
      strip.removeEventListener("pointerenter", onInteract);
      strip.removeEventListener("pointerleave", onRelease);
      strip.removeEventListener("pointerup", onRelease);
      strip.removeEventListener("touchend", onRelease);
      strip.removeEventListener("focusout", onRelease);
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
        className="absolute inset-0 -z-10 opacity-[0.07] dark:opacity-[0.05]"
        style={{
          backgroundImage: "radial-gradient(var(--ink) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="grid items-center gap-8 pt-10 pb-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:pt-14 lg:pb-12">
        <div className="px-4 lg:pl-[max(1rem,calc((100vw-80rem)/2+1rem))] lg:pr-6">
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

        <div
          ref={stripRef}
          role="region"
          aria-label="Galeri makanan, geser untuk melihat lainnya"
          tabIndex={0}
          className="no-scrollbar flex min-w-0 gap-5 overflow-x-auto px-5 pt-4 pb-9 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink lg:pr-[max(1rem,calc((100vw-80rem)/2+1rem))]"
        >
          {items.map((item, i) => (
            <Link
              key={item.key}
              href={item.href}
              data-anim="card"
              className={`group block w-[11.5rem] shrink-0 sm:w-[13.5rem] lg:w-[15rem] ${TILTS[i % TILTS.length]} ${
                i % 2 === 1 ? "mt-6" : ""
              }`}
            >
              <div
                data-anim="float"
                className="pop-card flex aspect-[3/4] flex-col overflow-hidden rounded-2xl bg-card"
              >
                <div
                  className={`relative flex-1 overflow-hidden ${item.image ? "bg-crust" : TONES[i % TONES.length]}`}
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(min-width:1024px) 240px, (min-width:640px) 216px, 184px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110 group-hover:rotate-2"
                    />
                  ) : (
                    item.art && (
                      <FoodArt
                        name={item.art}
                        className="absolute inset-0 m-auto w-[88%] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-2"
                      />
                    )
                  )}
                </div>
                <div className="border-t-[1.5px] border-ink bg-card px-3 py-2.5 text-foreground">
                  <p className="truncate font-display text-base leading-tight font-bold">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
