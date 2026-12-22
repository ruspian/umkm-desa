"use client";

import { useEffect } from "react";
import { animate, spring } from "animejs";

const SELECTOR = "[data-reveal]:not([data-revealed]):not([data-reveal-ready])";
const STAGGER_MS = 70;
const MAX_STAGGER = 8;

// Satu pengamat untuk seluruh situs. Elemen yang diberi atribut data-reveal
// disembunyikan lewat CSS, lalu naik dan muncul begitu masuk layar. Elemen
// yang muncul bersamaan masuk berurutan. Nilai data-reveal: "up" (bawaan),
// "fade", "pop" (membesar dengan pegas), "left".
const RevealObserver = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const show = (batch: HTMLElement[]) => {
      batch.forEach((el, index) => {
        const kind = el.dataset.reveal || "up";
        const delay = Math.min(index, MAX_STAGGER) * STAGGER_MS;

        el.style.opacity = "0";
        el.dataset.revealed = "";

        const from: Record<string, number[]> = { opacity: [0, 1] };
        if (kind === "up") from.translateY = [26, 0];
        if (kind === "left") from.translateX = [-26, 0];
        if (kind === "pop") from.scale = [0.92, 1];

        animate(el, {
          ...from,
          delay,
          duration: kind === "pop" ? 900 : 650,
          ease: kind === "pop" ? spring({ mass: 1, stiffness: 90, damping: 11 }) : "outExpo",
          onComplete: () => {
            el.style.removeProperty("opacity");
            el.style.removeProperty("transform");
            el.style.removeProperty("translate");
            el.style.removeProperty("scale");
          },
        });
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) =>
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
              ? -1
              : 1,
          );
        visible.forEach((el) => io.unobserve(el));
        if (visible.length) show(visible);
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        // JavaScript sudah mengambil alih, jadi aturan cadangan CSS tidak perlu
        el.style.animation = "none";
        el.dataset.revealReady = "";
        io.observe(el);
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
};

export default RevealObserver;
