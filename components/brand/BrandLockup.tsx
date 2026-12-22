"use client";

import { SiteLogo } from "@/components/SiteLogo";
import { BrandMark } from "@/components/brand/BrandMark";

// Lambang + nama situs (nama dari pengaturan admin, jadi ikut berganti per instance)
export const BrandLockup = ({
  tone = "light",
  markSize = 36,
}: {
  // "light": untuk latar terang, "dark": untuk latar arang
  tone?: "light" | "dark";
  markSize?: number;
}) => (
  <span className="inline-flex items-center gap-2">
    <BrandMark size={markSize} />
    <span
      className={`font-display text-[1.4rem] leading-none font-extrabold tracking-tight ${tone === "dark" ? "text-cream" : "text-foreground"}`}
    >
      <SiteLogo accentClass="text-brand-600 dark:text-brand-400" />
    </span>
  </span>
);
