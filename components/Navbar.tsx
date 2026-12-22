"use client";

import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import ProfilDropdown from "./ProfilDropdown";
import { ThemeToggle } from "./ThemeToggle";
import CartBadge from "./CartBadge";
import { useDebounce } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NavbarProps } from "@/types/navbar";
import { BrandLockup } from "@/components/brand/BrandLockup";

const NAV_LINKS = [
  { label: "Jelajah Produk", href: "/#produk" },
  { label: "Kisah Desa", href: "/#kisah" },
  { label: "Mitra UMKM", href: "/#gabung" },
];

const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openSearch, setOpenSearch] = useState(false);

  const isAuthenticated = !!user;
  const [debounceSearch] = useDebounce(searchQuery, 500);

  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const currentSearch = searchParams.get("search") || "";

    if (debounceSearch !== currentSearch) {
      if (debounceSearch) {
        params.set("search", debounceSearch);
      } else {
        params.delete("search");
      }

      router.replace(`${pathname}?${params.toString()}`);
    }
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
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-brand-200/60 focus-visible:outline-2 focus-visible:outline-ink dark:hover:bg-brand-500/20"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Cari produk"
              aria-expanded={openSearch}
              onClick={() => setOpenSearch(!openSearch)}
              className={`rounded-full p-2.5 text-foreground transition-colors hover:bg-brand-200/60 active:scale-95 dark:hover:bg-brand-500/20 ${openSearch ? "bg-brand-200/60 dark:bg-brand-500/20" : ""}`}
            >
              <Search className="size-[1.15rem]" aria-hidden="true" />
            </button>

            <ThemeToggle />

            {isAuthenticated ? (
              <div className="flex items-center">
                <CartBadge />
                <ProfilDropdown user={user} />
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full px-3.5 py-2.5 text-sm font-bold text-foreground hover:bg-brand-200/60 dark:hover:bg-brand-500/20"
              >
                Masuk
              </Link>
            )}

            <Link
              href="/#produk"
              className="pop-btn hidden rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-ink-fixed md:inline-flex"
            >
              Belanja Sekarang
            </Link>
          </div>
        </div>

        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
            openSearch ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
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
