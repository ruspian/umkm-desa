"use client";

import { useEffect, useRef, useState } from "react";

// Dipakai oleh app/error.tsx (dan global-error.tsx) untuk mencoba memuat ulang
// halaman yang gagal secara otomatis beberapa kali sebelum menampilkan pesan
// error ke pengunjung. Ini meredam kejadian seperti saat deploy ke server
// sendiri dan ke Vercel belum selesai bersamaan (lihat README, bagian "Deploy
// otomatis"): skema database sudah berubah tapi kode di salah satu server
// belum ikut, jadi beberapa halaman sempat error selama server itu menyusul.
// Jeda itu biasanya selesai dalam hitungan puluhan detik, jadi retry ini
// menunggu sampai sekitar itu sebelum menyerah dan menampilkan error asli.
const RETRY_DELAYS_MS = [3_000, 6_000, 12_000, 24_000, 45_000];
const MAX_ATTEMPTS = RETRY_DELAYS_MS.length;

// Jumlah percobaan disimpan di sessionStorage (dikunci dengan digest error)
// supaya tetap terhitung walau komponen ini pasang-copot lagi tiap kali
// reset() dipanggil dan errornya masih sama.
const retryKey = (digest: string | undefined) => `asli-auto-retry:${digest ?? "tanpa-digest"}`;

const readAttemptCount = (digest: string | undefined) => {
  try {
    return Number(sessionStorage.getItem(retryKey(digest)) ?? "0");
  } catch {
    return 0;
  }
};

const writeAttemptCount = (digest: string | undefined, count: number) => {
  try {
    sessionStorage.setItem(retryKey(digest), String(count));
  } catch {
    // sessionStorage tidak tersedia (mis. mode privat) -- lewati saja, retry
    // masih jalan, hanya hitungannya tidak bertahan lintas remount.
  }
};

export const useAutoRetryError = (error: Error & { digest?: string }, reset: () => void) => {
  // Dibaca sekali per pasang komponen ini (bukan di efek) supaya tampilan
  // (autoRetrying/attempt) langsung konsisten sejak render pertama, tanpa
  // perlu setState di dalam efek.
  const [previousAttempts] = useState(() => readAttemptCount(error.digest));
  const autoRetrying = previousAttempts < MAX_ATTEMPTS;
  const attempt = Math.min(previousAttempts + 1, MAX_ATTEMPTS);

  // reset() dipanggil dari dalam setTimeout di efek berikutnya, jadi disimpan
  // lewat ref (disetel setelah commit, bukan saat render) supaya efek itu
  // tidak perlu bergantung pada reset dan tidak restart kalau referensinya berubah.
  const resetRef = useRef(reset);
  useEffect(() => {
    resetRef.current = reset;
  });

  useEffect(() => {
    if (!autoRetrying) return;

    const delay = RETRY_DELAYS_MS[previousAttempts];
    const timer = setTimeout(() => {
      writeAttemptCount(error.digest, previousAttempts + 1);
      resetRef.current();
    }, delay);

    return () => clearTimeout(timer);
  }, [error.digest, previousAttempts, autoRetrying]);

  return { autoRetrying, attempt, maxAttempts: MAX_ATTEMPTS };
};
