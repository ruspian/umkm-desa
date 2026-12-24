"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { BrandLockup } from "@/components/brand/BrandLockup";

export type PanelMenuItem = {
  name: string;
  icon: ReactNode;
  href: string;
  // angka kecil di ujung menu (mis. jumlah pesanan baru). 0 / kosong = disembunyikan
  badge?: number;
};

type PanelSidebarProps = {
  label: string;
  items: PanelMenuItem[];
  // kartu atau tautan tambahan di atas tombol keluar
  footer?: ReactNode;
};

// Menu aktif = alamat paling spesifik yang cocok dengan halaman sekarang
const findActiveHref = (pathname: string, items: PanelMenuItem[]) =>
  items
    .map((item) => item.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];

// Bilah samping untuk panel admin dan panel penjual
const PanelSidebar = ({ label, items, footer }: PanelSidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const activeHref = findActiveHref(pathname, items);

  return (
    <>
      <button
        type="button"
        aria-label="Buka menu"
        onClick={() => setIsOpen(true)}
        className={`${isOpen ? "hidden" : "flex"} pop-btn fixed top-4 left-4 z-40 size-12 items-center justify-center rounded-2xl bg-card text-foreground lg:hidden`}
      >
        <Menu size={22} />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink-fixed/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-full w-72 flex-col border-r-[1.5px] border-ink bg-card p-5 transition-transform duration-300 ease-out lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setIsOpen(false)}
          className="absolute top-5 right-5 p-2 text-muted-foreground hover:text-foreground lg:hidden"
        >
          <X size={20} />
        </button>

        <div className="mb-8 px-2">
          <Link href="/" className="inline-block">
            <BrandLockup markSize={32} />
          </Link>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {label}
          </p>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto">
          {items.map((item, i) => {
            const isActive = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                style={{ "--i": i } as React.CSSProperties}
                className={`animate-slide-in group flex items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-sm font-bold transition-all ${
                  isActive
                    ? "border-ink bg-brand-500 text-ink-fixed shadow-pop-sm"
                    : "border-transparent text-foreground/70 hover:border-ink/20 hover:bg-brand-50 hover:text-foreground"
                }`}
              >
                <span
                  className={`transition-transform duration-200 ${isActive ? "" : "group-hover:scale-110 group-hover:-rotate-6"}`}
                >
                  {item.icon}
                </span>
                {item.name}
                {!!item.badge && item.badge > 0 && (
                  <span
                    aria-label={`${item.badge} baru`}
                    className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full border-[1.5px] border-ink bg-cabai-500 px-1.5 py-0.5 text-xs leading-none font-bold text-white"
                  >
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 space-y-3">
          {footer}
          <button
            type="button"
            onClick={() => signOut({ redirectTo: "/" })}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-cabai-600 transition-colors hover:bg-cabai-100"
          >
            <LogOut size={20} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
};

export default PanelSidebar;
