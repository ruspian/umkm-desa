"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";

type AnimatedNumberProps = {
  value: number;
  format?: (n: number) => string;
  className?: string;
};

// Angka yang berhitung naik dari nilai sebelumnya ke nilai baru
const AnimatedNumber = ({
  value,
  format = (n) => Math.round(n).toLocaleString("id-ID"),
  className,
}: AnimatedNumberProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const formatRef = useRef(format);

  useEffect(() => {
    formatRef.current = format;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      el.textContent = formatRef.current(value);
      return;
    }

    const state = { n: shown.current };
    const anim = animate(state, {
      n: value,
      duration: 900,
      ease: "outExpo",
      onUpdate: () => {
        shown.current = state.n;
        el.textContent = formatRef.current(state.n);
      },
    });

    return () => {
      anim.pause();
    };
  }, [value]);

  // Server dan render pertama memakai nilai akhir supaya tidak berkedip
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
};

export default AnimatedNumber;
