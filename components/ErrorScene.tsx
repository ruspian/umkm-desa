"use client";

import { type ReactNode, useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, spring, stagger } from "animejs";
import { BrandMark } from "@/components/brand/BrandMark";

type ErrorSceneProps = {
  code: string;
  title: string;
  message: string;
  siteName: string;
  actions: ReactNode;
};

// Halaman galat: angka jatuh dengan pegas, lalu bergoyang pelan
export const ErrorScene = ({
  code,
  title,
  message,
  siteName,
  actions,
}: ErrorSceneProps) => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root }).add(() => {
      animate("[data-err='tile']", {
        translateY: [-160, 0],
        rotate: (_: unknown, i = 0) => [i % 2 ? 14 : -14, i % 2 ? 3 : -3],
        opacity: [0, 1],
        ease: spring({ mass: 1, stiffness: 70, damping: 9 }),
        delay: stagger(140),
      });
      animate("[data-err='text']", {
        translateY: [18, 0],
        opacity: [0, 1],
        duration: 700,
        ease: "outExpo",
        delay: stagger(110, { start: 600 }),
      });
      animate("[data-err='mark']", {
        rotate: [-6, 6],
        translateY: [-6, 6],
        duration: 2600,
        alternate: true,
        loop: true,
        ease: "inOutSine",
      });
    });

    return () => scope.revert();
  }, []);

  return (
    <main
      ref={rootRef}
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-20"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(var(--ink) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="w-full max-w-xl text-center">
        <div className="mb-10 flex items-center justify-center gap-3">
          {code.split("").map((digit, i) => (
            <span
              key={i}
              data-err="tile"
              style={{ opacity: 0 }}
              className="pop-card flex h-28 w-20 items-center justify-center rounded-3xl bg-card font-display text-7xl font-extrabold text-foreground sm:h-36 sm:w-28 sm:text-8xl"
            >
              {digit}
            </span>
          ))}
          <span data-err="mark" className="-ml-2 hidden sm:block">
            <BrandMark size={72} />
          </span>
        </div>

        <h1
          data-err="text"
          style={{ opacity: 0 }}
          className="font-display text-4xl font-extrabold text-balance sm:text-5xl"
        >
          {title}
        </h1>
        <p
          data-err="text"
          style={{ opacity: 0 }}
          className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-muted-foreground"
        >
          {message}
        </p>
        <div
          data-err="text"
          style={{ opacity: 0 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          {actions}
        </div>

        <p className="mt-14 text-sm font-semibold text-muted-foreground">
          {siteName}
        </p>
      </div>
    </main>
  );
};

export const ErrorHomeLink = () => (
  <Link
    href="/"
    className="pop-btn inline-flex items-center rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed"
  >
    Ke beranda
  </Link>
);
