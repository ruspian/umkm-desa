"use client";

import { SiteLogo } from "@/components/SiteLogo";
import { BrandMark } from "@/components/brand/BrandMark";

// Lambang + nama situs (nama dari pengaturan admin, jadi ikut berganti per instance)
export const BrandLockup = ({
  tone = "light",
  markSize = 36,
}: {
  // "light": untuk latar terang, "dark": untuk latar gelap/hijau
  tone?: "light" | "dark";
  markSize?: number;
}) => (
  <span className="inline-flex items-center gap-2.5">
    <BrandMark
      size={markSize}
      badge={tone === "dark" ? "#f2b01e" : "#1d553b"}
      pin={tone === "dark" ? "#143626" : "#f2b01e"}
    />
    <span
      className={`font-display text-[1.45rem] leading-none font-extrabold tracking-tight ${tone === "dark" ? "text-white" : "text-brand-900 dark:text-white"}`}
    >
      <SiteLogo
        accentClass={tone === "dark" ? "text-kunyit-400" : "text-brand-500 dark:text-kunyit-400"}
      />
    </span>
  </span>
);
