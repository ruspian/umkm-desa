"use client";

import { BadgeCheck, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { animate, createScope, createTimeline, spring, stagger } from "animejs";
import { PhoneDemo } from "@/components/home/PhoneDemo";

const HEADLINE = "Usaha di rumah, pembelinya di mana-mana.";

type HeroProps = {
  sellerLabel: string;
  sellerBusy: boolean;
  onSellerClick: () => void;
};

const Hero = ({ sellerLabel, sellerBusy, onSellerClick }: HeroProps) => {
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
          "[data-anim='phone']",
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
  }, []);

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
            <button
              type="button"
              onClick={onSellerClick}
              disabled={sellerBusy}
              className="pop-btn inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
            >
              {sellerLabel}
            </button>
            <Link
              href="/cara-belanja"
              className="pop-btn inline-flex items-center rounded-full bg-card px-6 py-3 font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              Cara belanja
            </Link>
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

        <div className="flex justify-center px-6 pb-4 lg:pb-0 lg:pr-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div data-anim="phone" className="-rotate-2 py-2">
            <div data-anim="float">
              <PhoneDemo />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
