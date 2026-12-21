"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";

const LINKS = [
  { name: "Cara belanja", href: "/cara-belanja" },
  { name: "Pusat bantuan", href: "/faq" },
  { name: "Syarat dan ketentuan", href: "/terms" },
  { name: "Kebijakan privasi", href: "/privacy" },
];

const Footer = () => {
  const { siteName, adminWa } = useSite();

  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <Link
            href="/"
            aria-label="Beranda"
            className="inline-block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kunyit-400"
          >
            <BrandLockup tone="dark" markSize={36} />
          </Link>
          <p className="text-sm leading-relaxed text-brand-200/80">
            Tempat belanja produk UMKM desa. Beli langsung dari pembuatnya,
            pesan lewat WhatsApp.
          </p>
        </div>

        <nav aria-label="Bantuan">
          <h2 className="font-display text-base font-bold text-white">Bantuan</h2>
          <ul className="mt-4 space-y-3">
            {LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-brand-200/80 transition-colors hover:text-kunyit-400"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-base font-bold text-white">
            Hubungi admin
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-brand-200/80">
            Ada pertanyaan, kendala pesanan, atau ingin membuka toko?
          </p>
          {adminWa && (
            <a
              href={buildWaLink(adminWa, `Halo Admin ${siteName}, saya ingin bertanya.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-kunyit-500 px-5 py-2.5 text-sm font-bold text-brand-950 transition-colors hover:bg-kunyit-400"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Chat via WhatsApp
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-brand-200/60">
          © {new Date().getFullYear()} {siteName}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
