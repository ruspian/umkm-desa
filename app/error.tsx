"use client";

import { useEffect } from "react";
import { ErrorHomeLink, ErrorScene } from "@/components/ErrorScene";
import { useSite } from "@/providers/siteProvider";

// Dipakai saat sebuah halaman gagal dimuat (misalnya database sedang bermasalah)
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { siteName } = useSite();

  useEffect(() => {
    console.error("Halaman gagal dimuat:", error);
  }, [error]);

  return (
    <ErrorScene
      code="500"
      title="Ada yang tidak beres di sisi kami"
      message={`Halaman ini gagal dimuat. Coba lagi sebentar. Kalau masih begini, hubungi admin dan sebutkan kode ${error.digest ?? "tidak tersedia"}.`}
      siteName={siteName}
      actions={
        <>
          <button
            type="button"
            onClick={reset}
            className="pop-btn inline-flex items-center rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed"
          >
            Coba lagi
          </button>
          <ErrorHomeLink />
        </>
      }
    />
  );
}
