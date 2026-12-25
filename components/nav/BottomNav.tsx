"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  PackageSearch,
  ShoppingBasket,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import AccountSheet from "@/components/nav/AccountSheet";
import type { NavbarUser } from "@/types/navbar";

type Tab = {
  label: string;
  href: string;
  icon: LucideIcon;
  // awalan alamat yang membuat tab ini dianggap aktif
  match: string[];
};

const TABS: Tab[] = [
  { label: "Beranda", href: "/", icon: House, match: [] },
  {
    label: "Produk",
    href: "/produk",
    icon: ShoppingBasket,
    match: ["/produk", "/product"],
  },
  { label: "Mitra", href: "/mitra", icon: Store, match: ["/mitra", "/seller"] },
  {
    label: "Pesanan",
    href: "/pesanan",
    icon: PackageSearch,
    match: ["/pesanan"],
  },
];

// Kolom isian yang memunculkan keyboard. Saat itu tab bar disembunyikan supaya
// tidak memakan layar yang sudah sempit.
const NO_KEYBOARD_TYPES = new Set([
  "checkbox",
  "radio",
  "button",
  "submit",
  "reset",
  "file",
  "range",
  "color",
  "image",
]);

const needsKeyboard = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)
    return true;
  return el instanceof HTMLInputElement && !NO_KEYBOARD_TYPES.has(el.type);
};

const tabClass = (active: boolean) =>
  `flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold leading-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink ${
    active ? "text-foreground" : "text-muted-foreground"
  }`;

const iconClass = (active: boolean) =>
  `flex h-7 w-12 items-center justify-center rounded-full border-[1.5px] transition-colors ${
    active ? "border-ink bg-brand-200" : "border-transparent"
  }`;

const BottomNav = ({ user }: { user: NavbarUser | null }) => {
  const pathname = usePathname();
  const accountRef = useRef<HTMLButtonElement>(null);

  // Panel akun hanya terbuka di halaman tempat ia dibuka, jadi berpindah
  // halaman (termasuk tombol kembali) menutupnya tanpa effect tambahan.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const accountOpen = openedOn === pathname;

  const closeAccount = useCallback(() => setOpenedOn(null), []);

  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => setTyping(needsKeyboard(e.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const isActive = (tab: Tab) =>
    tab.href === "/"
      ? pathname === "/"
      : tab.match.some((prefix) => pathname.startsWith(prefix));

  return (
    <>
      <nav
        aria-label="Menu utama"
        className={`fixed inset-x-0 bottom-0 z-90 border-t-[1.5px] border-ink bg-background pb-[env(safe-area-inset-bottom,0px)] transition-transform duration-200 md:hidden ${
          typing ? "translate-y-full" : ""
        }`}
      >
        <ul className="mx-auto grid h-[4.25rem] max-w-xl grid-cols-5">
          {TABS.map((tab) => {
            const active = isActive(tab);
            const Icon = tab.icon;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={tabClass(active)}
                >
                  <span className={iconClass(active)}>
                    <Icon className="size-[1.2rem]" aria-hidden="true" />
                  </span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              ref={accountRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={accountOpen}
              onClick={() => setOpenedOn(pathname)}
              className={tabClass(
                accountOpen || pathname.startsWith("/setting"),
              )}
            >
              <span
                className={iconClass(
                  accountOpen || pathname.startsWith("/setting"),
                )}
              >
                <UserRound className="size-[1.2rem]" aria-hidden="true" />
              </span>
              Akun
            </button>
          </li>
        </ul>
      </nav>

      <AccountSheet
        open={accountOpen}
        user={user}
        onClose={closeAccount}
        returnFocusTo={accountRef}
      />
    </>
  );
};

export default BottomNav;
