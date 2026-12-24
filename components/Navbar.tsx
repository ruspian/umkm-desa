"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import ProfilDropdown from "./ProfilDropdown";
import CartBadge from "./CartBadge";
import { useDebounce } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NavbarProps } from "@/types/navbar";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { useSite } from "@/providers/siteProvider";
import { useInApp } from "@/lib/use-in-app";

const NAV_LINKS = [
  { label: "Jelajah Produk", href: "/produk" },
  { label: "Mitra UMKM", href: "/mitra" },
];

const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { apkUrl } = useSite();
  const inApp = useInApp();
  const navLinks =
    apkUrl && !inApp ? [...NAV_LINKS, { label: "Aplikasi", href: "/aplikasi" }] : NAV_LINKS;
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState<string>(
    () => searchParams.get("search") ?? "",
  );
  const [openSearch, setOpenSearch] = useState(false);

  const isAuthenticated = !!user;
  const [debounceSearch] = useDebounce(searchQuery, 500);

  // Hasil pencarian selalu tampil di halaman katalog. `applied` mencegah
  // pencarian lama diulang saat pengguna berpindah halaman.
  const applied = useRef(searchParams.get("search") ?? "");

  useEffect(() => {
    if (debounceSearch === applied.current) return;
    applied.current = debounceSearch;

    const onCatalog = pathname === "/produk";
    const params = new URLSearchParams(onCatalog ? searchParams : undefined);
    if (debounceSearch) params.set("search", debounceSearch);
    else params.delete("search");
    params.delete("page");

    if (!onCatalog && !debounceSearch) return;
    const url = `/produk${params.size ? `?${params.toString()}` : ""}`;
    if (onCatalog) router.replace(url);
    else router.push(url);
  }, [debounceSearch, pathname, router, searchParams]);

  return (
    <>
      {openSearch && (
        <div
          className="fixed inset-0 z-40 bg-black/20 sm:hidden"
          onClick={() => setOpenSearch(false)} // Klik di mana saja untuk menutup
        />
      )}

      <header className="sticky top-0 z-100 w-full border-b-[1.5px] border-ink bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-4 md:h-[4.25rem]">
          <Link
            href="/"
            aria-label="Beranda"
            className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <BrandLockup markSize={36} />
          </Link>

          <nav aria-label="Utama" className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-brand-200/60 focus-visible:outline-2 focus-visible:outline-ink ${
                    active ? "bg-brand-200/70" : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Cari produk"
              aria-expanded={openSearch}
              onClick={() => setOpenSearch(!openSearch)}
              className={`rounded-full p-2.5 text-foreground transition-colors hover:bg-brand-200/60 ${openSearch ?"bg-brand-200/60 " : ""}`}
            >
              <Search className="size-[1.15rem]" aria-hidden="true" />
            </button>

            <CartBadge />

            {isAuthenticated ? (
              <ProfilDropdown user={user} />
            ) : (
              <Link
                href="/login"
                className="pop-btn rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-ink-fixed"
              >
                Masuk
              </Link>
            )}

          </div>
        </div>

        {/* Di HP, tautan utama pindah ke baris sendiri di bawah logo */}
        <nav
          aria-label="Utama"
          className="flex gap-2 overflow-x-auto px-3 pb-2.5 sm:px-4 md:hidden"
        >
          {navLinks.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border-[1.5px] px-3.5 py-1.5 text-sm font-semibold ${
                  active
                    ? "border-ink bg-brand-200"
                    : "border-ink/20 bg-card"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${ openSearch ?"max-h-24 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <form
            onSubmit={(e) => e.preventDefault()}
            className="relative mx-auto max-w-7xl px-3 pb-3 sm:px-4"
          >
            <Search
              className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-[65%] text-muted-foreground sm:left-8"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari produk"
              placeholder="Cari produk, misalnya kopi atau keripik"
              tabIndex={openSearch ? 0 : -1}
              className="w-full rounded-full border-[1.5px] border-ink bg-card py-3 pr-4 pl-11 text-sm font-medium outline-none transition-shadow placeholder:text-muted-foreground focus:shadow-pop-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={openSearch}
            />
          </form>
        </div>
      </header>
    </>
  );
};

export default Navbar;
