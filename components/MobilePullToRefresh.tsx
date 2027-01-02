"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

declare global {
  interface Window {
    Capacitor?: { isNativePlatform?: () => boolean };
  }
}

const PULL_THRESHOLD = 72; // px tarikan ke bawah buat memicu refresh
const MAX_PULL = 110;

// Status "lagi jalan di dalam aplikasi Android atau tidak" tidak pernah
// berubah setelah aplikasi dibuka, jadi disinkronkan lewat
// useSyncExternalStore (bukan setState di dalam effect) supaya render
// pertama di server & klien tetap sama (keduanya "false") dan baru terbaca
// begitu komponen nyala di browser.
const subscribeNoop = () => () => {};
const getIsNative = () => !!window.Capacitor?.isNativePlatform?.();
const getIsNativeServer = () => false;

// Situs ini juga dibuka lewat aplikasi Android (WebView Capacitor yang
// langsung memuat situs produksi -- lihat mobile/capacitor.config.js), jadi
// perubahan di komponen ini langsung berlaku di aplikasi tanpa build ulang
// APK. WebView itu tidak otomatis ambil data terbaru waktu aplikasi dibuka
// lagi dari background, dan tidak punya gestur "tarik ke bawah buat
// refresh" bawaan seperti browser. Komponen ini menambahkan keduanya, tapi
// HANYA kalau berjalan di dalam aplikasi Android (dideteksi lewat
// window.Capacitor) -- di browser biasa (HP maupun desktop) komponen ini
// tidak melakukan apa-apa, karena pull-to-refresh browser bawaan sudah ada.
const MobilePullToRefresh = () => {
  const router = useRouter();
  const isNative = useSyncExternalStore(subscribeNoop, getIsNative, getIsNativeServer);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const pullRef = useRef(0);

  useEffect(() => {
    if (!isNative) return;

    // balik dari background (buka lagi aplikasinya) -> ambil data terbaru
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const setPullValue = (value: number) => {
      pullRef.current = value;
      setPull(value);
    };

    const onTouchStart = (e: TouchEvent) => {
      startY.current = window.scrollY === 0 ? e.touches[0].clientY : null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startY.current === null) return;

      const delta = e.touches[0].clientY - startY.current;

      if (delta > 0 && window.scrollY === 0) {
        setPullValue(Math.min(delta, MAX_PULL));
      } else {
        startY.current = null;
        setPullValue(0);
      }
    };

    const onTouchEnd = () => {
      if (startY.current === null) return;
      startY.current = null;

      if (pullRef.current >= PULL_THRESHOLD) {
        setRefreshing(true);
        router.refresh();
        setTimeout(() => {
          setRefreshing(false);
          setPullValue(0);
        }, 700);
      } else {
        setPullValue(0);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [isNative, router]);

  if (!isNative) return null;

  const progress = Math.min(pull / PULL_THRESHOLD, 1);

  return (
    <div
      aria-hidden
      className="fixed left-1/2 top-3 z-[60] -translate-x-1/2"
      style={{
        opacity: refreshing ? 1 : progress,
        transform: `translate(-50%, ${Math.min(pull, MAX_PULL) - (refreshing ? 0 : 36)}px)`,
        transition: pull === 0 || refreshing ? "transform 200ms ease, opacity 200ms ease" : "none",
      }}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-ink/10">
        <RefreshCw
          size={18}
          className={`text-brand-600 ${refreshing ? "animate-spin" : ""}`}
          style={!refreshing ? { transform: `rotate(${progress * 360}deg)` } : undefined}
        />
      </div>
    </div>
  );
};

export default MobilePullToRefresh;
