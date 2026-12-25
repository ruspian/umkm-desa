"use client";

import { useEffect, useRef, type RefObject } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CircleQuestionMark,
  LayoutDashboard,
  LogOut,
  Settings,
  Smartphone,
  Store,
  X,
  type LucideIcon,
} from "lucide-react";
import { useSite } from "@/providers/siteProvider";
import { useInApp } from "@/lib/use-in-app";
import type { NavbarUser } from "@/types/navbar";

type Props = {
  open: boolean;
  user: NavbarUser | null;
  onClose: () => void;
  returnFocusTo: RefObject<HTMLElement | null>;
};

const rowClass =
  "flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left text-[15px] font-semibold transition-colors hover:bg-brand-100 active:bg-brand-200 focus-visible:outline-2 focus-visible:outline-ink";

const RowIcon = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-brand-100">
    <Icon className="size-[1.1rem]" aria-hidden="true" />
  </span>
);

const FOCUSABLE = "a[href], button:not([disabled])";

const AccountSheet = ({ open, user, onClose, returnFocusTo }: Props) => {
  const { apkUrl } = useSite();
  const inApp = useInApp();
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = returnFocusTo.current;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      // Fokus tetap berputar di dalam panel selama panel terbuka
      const items = panel.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open, onClose, returnFocusTo]);

  const showApp = !!apkUrl && !inApp;
  const displayName = user?.name || user?.email || "";
  const duration = reduceMotion ? 0 : 0.22;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="backdrop"
          aria-hidden="true"
          className="fixed inset-0 z-120 bg-ink-fixed/45 md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          onClick={onClose}
        />
      )}
      {open && (
        <motion.div
          key="panel"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Akun"
          className="fixed inset-x-0 bottom-0 z-130 mx-auto max-w-xl rounded-t-3xl md:hidden border-[1.5px] border-b-0 border-ink bg-card px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration, ease: [0.32, 0.72, 0, 1] }}
        >
          <div className="flex items-start gap-3">
            {user ? (
              <>
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-brand-500 font-display text-lg font-bold text-ink-fixed"
                >
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base font-bold">
                    {displayName}
                  </p>
                  {user.name && user.email && (
                    <p className="truncate text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold">Belum masuk</p>
                <p className="text-sm text-muted-foreground">
                  Masuk untuk melihat pesanan dan membuka toko.
                </p>
              </div>
            )}
            <button
              type="button"
              aria-label="Tutup"
              onClick={onClose}
              className="-mt-1 -mr-1 shrink-0 rounded-full p-2.5 transition-colors hover:bg-brand-200/60 focus-visible:outline-2 focus-visible:outline-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          {!user && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                className="pop-btn rounded-full bg-brand-500 px-5 py-2.5 text-center text-sm font-bold text-ink-fixed"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="pop-btn rounded-full bg-card px-5 py-2.5 text-center text-sm font-bold"
              >
                Daftar
              </Link>
            </div>
          )}

          <ul className="mt-3 space-y-0.5">
            {user?.role === "PENJUAL" && (
              <li>
                <Link href="/toko" className={rowClass}>
                  <RowIcon icon={Store} />
                  Toko saya
                </Link>
              </li>
            )}
            {user?.role === "ADMIN" && (
              <li>
                <Link href="/admin" className={rowClass}>
                  <RowIcon icon={LayoutDashboard} />
                  Dasbor admin
                </Link>
              </li>
            )}
            {user && (
              <li>
                <Link href="/setting" className={rowClass}>
                  <RowIcon icon={Settings} />
                  Pengaturan akun
                </Link>
              </li>
            )}
            {showApp && (
              <li>
                <Link href="/aplikasi" className={rowClass}>
                  <RowIcon icon={Smartphone} />
                  Pasang aplikasi Android
                </Link>
              </li>
            )}
            <li>
              <Link href="/faq" className={rowClass}>
                <RowIcon icon={CircleQuestionMark} />
                Pusat bantuan
              </Link>
            </li>
            {user && (
              <li>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className={`${rowClass} text-cabai-600`}
                >
                  <RowIcon icon={LogOut} />
                  Keluar
                </button>
              </li>
            )}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AccountSheet;
