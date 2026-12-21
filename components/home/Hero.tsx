"use client";

import { ArrowDown, BadgeCheck, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { animate, createScope, createTimeline, stagger } from "animejs";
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

const TONES = [
  "bg-kunyit-100 text-brand-950",
  "bg-cabai-100 text-brand-950",
  "bg-brand-100 text-brand-950",
];

const HEADLINE = "Rasa asli desa, langsung dari dapur penjualnya.";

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
      if (!visible) stopDrift();
      else if (!paused) startDrift();
    });
    observer.observe(root);

    const scope = createScope({ root }).add(() => {
      // Satu adegan pembuka: kata judul naik, lalu kartu makanan muncul berurutan
      createTimeline({ defaults: { ease: "outExpo" } })
        .add("[data-anim='word']", {
          translateY: ["105%", "0%"],
          opacity: [0, 1],
          duration: 1000,
          delay: stagger(70),
        })
        .add(
          "[data-anim='fade']",
          {
            translateY: [14, 0],
            opacity: [0, 1],
            duration: 800,
            delay: stagger(90),
          },
          "-=650",
        )
        .add(
          "[data-anim='card']",
          {
            translateY: [110, 0],
            rotate: [stagger([-5, 5]), 0],
            opacity: [0, 1],
            duration: 1200,
            delay: stagger(110),
          },
          "-=1100",
        )
        .then(() => startDrift());
    });

    return () => {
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
      className="hero-anim relative isolate overflow-hidden bg-brand-900 text-white"
    >
      {/* Anyaman tikar, sangat tipis, sebagai tekstur latar */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0 2px, transparent 2px 14px), repeating-linear-gradient(-45deg, #fff 0 2px, transparent 2px 14px)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-24 top-1/3 -z-10 size-96 rounded-full bg-kunyit-500/10 blur-3xl"
      />

      <div className="grid items-center gap-10 pt-12 pb-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:pt-16 lg:pb-16">
        <div className="px-4 lg:pl-[max(1rem,calc((100vw-80rem)/2+1rem))] lg:pr-6">
          <h1 className="font-display text-[2.6rem] leading-[1.02] font-extrabold tracking-tight text-balance sm:text-[3.4rem] lg:text-[3.6rem] xl:text-[4.1rem]">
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
            className="mt-6 max-w-md text-lg leading-relaxed text-brand-100/90"
          >
            Belanja langsung dari UMKM di sekitarmu. Pilih produknya, pesan
            lewat WhatsApp, selesai.
          </p>

          <div data-anim="fade" className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#produk"
              className="inline-flex items-center gap-2 rounded-full bg-kunyit-500 px-7 py-3.5 font-bold text-brand-950 transition-colors hover:bg-kunyit-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kunyit-300"
            >
              Lihat produk
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onSellerClick}
              disabled={sellerBusy}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
            >
              {sellerLabel}
            </button>
          </div>

          <ul
            data-anim="fade"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-100/80"
          >
            <li className="flex items-center gap-2">
              <BadgeCheck size={16} className="text-kunyit-400" aria-hidden="true" />
              Penjual diverifikasi admin
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle size={16} className="text-kunyit-400" aria-hidden="true" />
              Pesan lewat WhatsApp
            </li>
          </ul>
        </div>

        <div
          ref={stripRef}
          role="region"
          aria-label="Galeri makanan, geser untuk melihat lainnya"
          tabIndex={0}
          className="no-scrollbar flex min-w-0 gap-4 overflow-x-auto px-4 pt-2 pb-12 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-kunyit-300 lg:gap-5 lg:pr-[max(1rem,calc((100vw-80rem)/2+1rem))]"
        >
          {items.map((item, i) => (
            <Link
              key={item.key}
              href={item.href}
              data-anim="card"
              className={`group relative block aspect-[3/4] w-[11.5rem] shrink-0 overflow-hidden rounded-t-[999px] rounded-b-2xl sm:w-[13.5rem] lg:w-[15.5rem] ${
                i % 2 === 1 ? "mt-8 lg:mt-14" : ""
              } ${item.image ? "bg-brand-800" : TONES[i % TONES.length]}`}
            >
              {item.image ? (
                <>
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(min-width:1024px) 248px, (min-width:640px) 216px, 184px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-brand-950/85 via-transparent to-transparent" />
                </>
              ) : (
                item.art && (
                  <FoodArt
                    name={item.art}
                    className="absolute inset-x-3 bottom-14 w-[calc(100%-1.5rem)] transition-transform duration-500 group-hover:-translate-y-1"
                  />
                )
              )}
              <div
                className={`absolute inset-x-0 bottom-0 p-4 ${item.image ? "text-white" : ""}`}
              >
                <p className="font-display text-lg leading-tight font-bold">
                  {item.title}
                </p>
                <p
                  className={`truncate text-xs ${item.image ? "text-white/80" : "text-brand-800/80"}`}
                >
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
