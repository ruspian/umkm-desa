"use client";

import { useEffect, useRef } from "react";
import { createScope, createTimeline, spring } from "animejs";
import {
  Check,
  CheckCheck,
  ChevronLeft,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { FoodArt } from "@/components/home/FoodArt";

// Layar 256 x 520 px. Semua koordinat jari (tap) mengacu ke ukuran ini.
const TAP = 18; // setengah diameter penanda jari
const at = (x: number, y: number) => ({
  translateX: x - TAP,
  translateY: y - TAP,
});

const POINTS = {
  start: at(170, 520),
  addButton: at(128, 442),
  cart: at(234, 24),
  plus: at(220, 126),
  orderButton: at(128, 462),
};

const hidden = { opacity: 0 } as const;

// Urutan yang diperagakan: pilih produk, masuk keranjang, tambah jumlah,
// kirim pesanan lewat WhatsApp, balasan penjual. Berulang pelan.
export const PhoneDemo = () => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = (key: string) => `[data-ph='${key}']`;

    // Gerak dikurangi: tanpa jari dan gerakan, hanya pergantian layar pelan
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const els = (key: string) =>
        Array.from(root.querySelectorAll<HTMLElement>(q(key)));
      const set = (key: string, opacity: number) =>
        els(key).forEach((el) => {
          el.style.opacity = String(opacity);
          el.style.transform = "none";
          el.style.transition = "opacity 600ms ease";
        });

      // keadaan akhir tiap layar
      ["qty2", "total2", "bubbleOut", "bubbleIn", "ticks", "toast"].forEach(
        (key) => set(key, 1),
      );
      ["qty1", "total1"].forEach((key) => set(key, 0));
      set("badge", 1);

      const screens = ["s1", "s2", "s3"];
      let current = 0;
      screens.forEach((key, i) => set(key, i === 0 ? 1 : 0));

      const interval = setInterval(() => {
        const next = (current + 1) % screens.length;
        set(screens[current], 0);
        set(screens[next], 1);
        current = next;
      }, 3500);

      return () => clearInterval(interval);
    }

    let timer: ReturnType<typeof setTimeout> | undefined;

    const scope = createScope({ root }).add(() => {
      const tl = createTimeline({
        loop: true,
        autoplay: false,
        defaults: { ease: "outQuad" },
      });

      const press = (time: number) =>
        tl.add(q("tap"), { scale: [1, 0.72, 1], duration: 280 }, time);
      const swap = (from: string, to: string, time: number, d = 220) =>
        tl
          .add(q(from), { opacity: [1, 0], duration: d }, time)
          .add(q(to), { opacity: [0, 1], duration: d }, time);

      tl
        // awal tiap putaran
        .set(q("tap"), { opacity: 0, scale: 1, ...POINTS.start }, 0)
        // 1. ketuk "Tambah ke keranjang"
        .add(
          q("tap"),
          { opacity: [0, 1], ...POINTS.addButton, duration: 800 },
          500,
        )
        .call(() => {}, 1300);
      press(1400);
      swap("add1", "add2", 1480, 160);
      tl.add(
        q("badge"),
        {
          scale: [0, 1],
          ease: spring({ mass: 1, stiffness: 120, damping: 10 }),
        },
        1560,
      )
        // 2. ke keranjang
        .add(q("tap"), { ...POINTS.cart, duration: 650 }, 2300);
      press(2950);
      swap("s1", "s2", 3050);
      // 3. tambah jumlah
      tl.add(q("tap"), { ...POINTS.plus, duration: 650 }, 3500);
      press(4150);
      swap("qty1", "qty2", 4230, 160);
      swap("total1", "total2", 4230, 160);
      // 4. pesan lewat WhatsApp
      tl.add(q("tap"), { ...POINTS.orderButton, duration: 700 }, 4900);
      press(5600);
      swap("s2", "s3", 5720, 260);
      tl.add(q("tap"), { opacity: [1, 0], duration: 200 }, 5760)
        // 5. obrolan
        .add(
          q("bubbleOut"),
          { opacity: [0, 1], translateY: [14, 0], duration: 450 },
          6300,
        )
        .add(q("ticks"), { opacity: [0, 1], duration: 300 }, 7000)
        .add(
          q("bubbleIn"),
          { opacity: [0, 1], translateY: [14, 0], duration: 450 },
          7600,
        )
        .add(
          q("toast"),
          {
            opacity: [0, 1],
            scale: [0.9, 1],
            ease: spring({ mass: 1, stiffness: 100, damping: 12 }),
          },
          8500,
        );
      // kembali ke awal
      swap("s3", "s1", 10800, 400);
      tl.set(
        [q("add1"), q("qty1"), q("total1")],
        { opacity: 1 },
        11250,
      )
        .set(
          [
            q("add2"),
            q("qty2"),
            q("total2"),
            q("bubbleOut"),
            q("bubbleIn"),
            q("ticks"),
            q("toast"),
          ],
          { opacity: 0 },
          11250,
        )
        .set(q("badge"), { scale: 0 }, 11250)
        .add(q("s1"), { opacity: [1, 1], duration: 1 }, 11900);

      timer = setTimeout(() => tl.play(), 1800);
    });

    return () => {
      if (timer) clearTimeout(timer);
      scope.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Contoh memesan produk lewat AsliSini: pilih produk, masuk keranjang, lalu kirim pesanan ke penjual lewat WhatsApp"
      className="relative h-[536px] w-[272px] rounded-[2.6rem] border-[1.5px] border-ink bg-ink-fixed p-2 shadow-[8px_8px_0_0_var(--pop)]"
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2.1rem] bg-background text-foreground select-none">
        {/* Layar 1: etalase */}
        <div data-ph="s1" className="absolute inset-0">
          <div className="flex h-12 items-center justify-between border-b border-ink/15 px-3">
            <span className="flex items-center gap-1.5">
              <BrandMark size={24} />
              <span className="font-display text-sm font-extrabold">
                AsliSini
              </span>
            </span>
            <span className="relative">
              <ShoppingCart size={20} aria-hidden="true" />
              <span
                data-ph="badge"
                style={{ transform: "scale(0)" }}
                className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-cabai-500 text-[10px] font-bold text-white"
              >
                1
              </span>
            </span>
          </div>
          <div className="absolute top-[60px] right-3 left-3 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-card">
            <div className="flex h-[210px] items-center justify-center border-b-[1.5px] border-ink bg-brand-100">
              <FoodArt name="keripik" className="w-[78%]" />
            </div>
            <div className="p-3">
              <p className="text-[10px] text-muted-foreground">Dapur Bu Siti</p>
              <p className="text-sm leading-tight font-semibold">
                Keripik Pisang Madu
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-brand-700">
                Rp18.000
              </p>
            </div>
          </div>
          <div className="absolute top-[420px] right-4 left-4 h-11 rounded-full border-[1.5px] border-ink bg-brand-500 text-ink-fixed">
            <span
              data-ph="add1"
              className="absolute inset-0 flex items-center justify-center gap-1 text-xs font-bold"
            >
              <Plus size={14} aria-hidden="true" /> Tambah ke keranjang
            </span>
            <span
              data-ph="add2"
              style={hidden}
              className="absolute inset-0 flex items-center justify-center gap-1 text-xs font-bold"
            >
              <Check size={14} aria-hidden="true" /> Masuk keranjang
            </span>
          </div>
        </div>

        {/* Layar 2: keranjang */}
        <div data-ph="s2" style={hidden} className="absolute inset-0 bg-background">
          <div className="flex h-12 items-center gap-1 border-b border-ink/15 px-2">
            <ChevronLeft size={20} aria-hidden="true" />
            <span className="font-display text-sm font-extrabold">Keranjang</span>
          </div>
          <div className="absolute top-16 right-3 left-3 h-[84px] rounded-2xl border-[1.5px] border-ink bg-card">
            <div className="absolute top-2.5 left-2.5 flex size-14 items-center justify-center rounded-xl border-[1.5px] border-ink bg-brand-100">
              <FoodArt name="keripik" className="w-[88%]" />
            </div>
            <div className="absolute top-3 right-2.5 left-[74px]">
              <p className="truncate text-xs font-semibold">Keripik Pisang Madu</p>
              <p className="text-[11px] text-muted-foreground">Rp18.000</p>
            </div>
            <div className="absolute right-2.5 bottom-2 flex items-center gap-1">
              <span className="flex size-7 items-center justify-center rounded-full border-[1.5px] border-ink bg-card">
                <Minus size={12} aria-hidden="true" />
              </span>
              <span className="relative h-7 w-6 text-center text-sm leading-7 font-bold">
                <span data-ph="qty1" className="absolute inset-0">1</span>
                <span data-ph="qty2" style={hidden} className="absolute inset-0">2</span>
              </span>
              <span className="flex size-7 items-center justify-center rounded-full border-[1.5px] border-ink bg-brand-500 text-ink-fixed">
                <Plus size={12} aria-hidden="true" />
              </span>
            </div>
          </div>
          <div className="absolute top-[164px] right-4 left-4 flex items-baseline justify-between">
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="relative h-6 w-24 text-right font-display text-lg font-extrabold">
              <span data-ph="total1" className="absolute inset-0">Rp18.000</span>
              <span data-ph="total2" style={hidden} className="absolute inset-0">Rp36.000</span>
            </span>
          </div>
          <div className="absolute top-[440px] right-4 left-4 flex h-11 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-ink bg-brand-500 text-xs font-bold text-ink-fixed">
            <MessageCircle size={14} aria-hidden="true" />
            Pesan lewat WhatsApp
          </div>
        </div>

        {/* Layar 3: obrolan WhatsApp */}
        <div data-ph="s3" style={hidden} className="absolute inset-0 bg-crust">
          <div className="flex h-14 items-center gap-2 bg-ink-fixed px-2 text-cream">
            <ChevronLeft size={20} aria-hidden="true" />
            <span className="flex size-8 items-center justify-center rounded-full bg-brand-300 text-sm font-bold text-ink-fixed">
              D
            </span>
            <span className="leading-tight">
              <span className="block text-xs font-bold">Dapur Bu Siti</span>
              <span className="block text-[10px] text-cream/70">online</span>
            </span>
          </div>
          <div className="space-y-3 p-3">
            <div
              data-ph="bubbleOut"
              style={hidden}
              className="ml-auto w-[88%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-[12px] leading-snug text-ink-fixed shadow-[1px_1px_0_0_rgb(31_29_27/0.25)]"
            >
              <p>Assalamualaikum, saya mau pesan:</p>
              <p className="mt-0.5">- Keripik Pisang Madu x2</p>
              <p className="mt-1 flex items-center justify-end gap-0.5 text-[10px] text-ink-fixed/60">
                09.41
                <span data-ph="ticks" style={hidden} className="inline-flex text-sky-500">
                  <CheckCheck size={13} aria-hidden="true" />
                </span>
              </p>
            </div>
            <div
              data-ph="bubbleIn"
              style={hidden}
              className="w-[80%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[12px] leading-snug text-ink-fixed shadow-[1px_1px_0_0_rgb(31_29_27/0.25)]"
            >
              Waalaikumsalam kak, siap! Pesanannya kami proses ya.
              <p className="mt-1 text-right text-[10px] text-ink-fixed/60">09.42</p>
            </div>
          </div>
          <div
            data-ph="toast"
            style={hidden}
            className="absolute right-4 bottom-8 left-4 flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-ink bg-brand-500 py-2.5 text-xs font-bold text-ink-fixed"
          >
            <Check size={14} aria-hidden="true" /> Pesanan terkirim
          </div>
        </div>

        {/* Jari */}
        <span
          data-ph="tap"
          style={{ opacity: 0, transform: "translate(152px, 502px)" }}
          className="pointer-events-none absolute top-0 left-0 z-30 size-9 rounded-full border-[1.5px] border-ink bg-brand-500/45"
        />
        <span className="absolute bottom-1.5 left-1/2 z-20 h-1 w-20 -translate-x-1/2 rounded-full bg-ink/30" />
      </div>
    </div>
  );
};
