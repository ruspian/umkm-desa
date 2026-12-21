"use client";

import React, { useEffect, useState } from "react";
import { Search, LogIn } from "lucide-react";
import Link from "next/link";
import ProfilDropdown from "./ProfilDropdown";
import { ThemeToggle } from "./ThemeToggle";
import CartBadge from "./CartBadge";
import { useDebounce } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NavbarProps } from "@/types/navbar";
import { BrandLockup } from "@/components/brand/BrandLockup";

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
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 sm:hidden transition-opacity"
          onClick={() => setOpenSearch(false)} // Klik dimana saja untuk tutup
        />
      )}

      <nav className="sticky top-0 z-100 w-full px-3 pt-3 sm:px-4">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 rounded-2xl border border-border bg-background/85 px-3 sm:gap-4 sm:px-4 shadow-sm backdrop-blur-xl md:h-[4.5rem] md:px-6">
          <Link
            href="/"
            aria-label="Beranda"
            className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
          >
            <BrandLockup markSize={32} />
          </Link>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex-1 max-w-xl relative group hidden sm:block"
          >
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="size-5 text-muted-foreground transition-colors group-focus-within:text-brand-600" />
            </div>
            <input
              type="search"
              aria-label="Cari produk"
              placeholder="Cari produk desa..."
              className="w-full rounded-full border border-border bg-card py-3 pr-4 pl-12 text-sm font-medium outline-none transition-colors placeholder:text-muted-foreground focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Cari produk"
              aria-expanded={openSearch}
              onClick={() => setOpenSearch(!openSearch)}
              className="sm:hidden rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-accent active:scale-95"
            >
              <Search
                className={`w-4 h-4 ${openSearch ? "text-brand-600" : ""}`}
              />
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
                className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-3.5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-800"
              >
                <LogIn className="hidden size-4 sm:block" aria-hidden="true" />
                Masuk
              </Link>
            )}
          </div>
        </div>

        <div
          className={`sm:hidden relative z-50 overflow-hidden transition-all duration-300 ease-in-out ${
            openSearch ? "max-h-20 opacity-100 mt-2" : "max-h-0 opacity-0"
          }`}
        >
          <div className="max-w-7xl mx-auto relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-brand-600" />
            </div>
            <input
              type="search"
              aria-label="Cari produk"
              placeholder="Cari produk desa..."
              className="w-full rounded-full border border-border bg-card py-3.5 pr-4 pl-12 text-sm font-medium shadow-lg outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={openSearch}
            />
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
