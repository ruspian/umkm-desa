"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";
import { useInApp } from "@/lib/use-in-app";

const LINKS = [
  { name: "Cara belanja", href: "/cara-belanja" },
  { name: "Pusat bantuan", href: "/faq" },
  { name: "Syarat dan ketentuan", href: "/terms" },
  { name: "Kebijakan privasi", href: "/privacy" },
];

const Footer = () => {
  const { siteName, adminWa, apkUrl } = useSite();
  const inApp = useInApp();
  const links =
    apkUrl && !inApp ? [{ name: "Pasang aplikasi Android", href: "/aplikasi" }, ...LINKS] : LINKS;

  return (
    <footer className="border-t-[1.5px] border-ink bg-ink-fixed text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div className="max-w-sm space-y-4">
          <Link
            href="/"
            aria-label="Beranda"
            className="inline-block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400"
          >
            <BrandLockup tone="dark" markSize={40} />
          </Link>
          <p className="text-sm leading-relaxed text-cream/70">
            Tempat belanja produk UMKM. Beli langsung dari pembuatnya, pesan
            lewat WhatsApp.
          </p>
        </div>

        <nav aria-label="Bantuan">
          <h2 className="font-display text-base font-bold">Bantuan</h2>
          <ul className="mt-4 space-y-3">
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-cream/70 transition-colors hover:text-brand-400"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-base font-bold">
            Punya usaha dan mau berjualan?
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            Tanyakan caranya ke admin, atau langsung daftar dari halaman depan.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/#gabung"
              className="inline-flex items-center rounded-full border-[1.5px] border-cream/60 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-cream/10"
            >
              Jadi mitra UMKM
            </Link>
            {adminWa && (
              <a
                href={buildWaLink(adminWa, `Halo Admin ${siteName}, saya ingin bertanya.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-fixed transition-colors hover:bg-brand-400"
              >
                <MessageCircle size={16} aria-hidden="true" />
                Chat via WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-cream/50">
          © {new Date().getFullYear()} {siteName}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
