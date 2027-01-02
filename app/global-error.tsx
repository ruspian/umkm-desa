"use client";

import { useAutoRetryError } from "@/lib/useAutoRetryError";

// Cadangan terakhir saat layout utama sendiri yang gagal. Tidak bisa memakai
// komponen lain karena layout (dan semua provider) tidak ikut terpasang.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { autoRetrying, attempt, maxAttempts } = useAutoRetryError(error, reset);

  if (autoRetrying) {
    return (
      <html lang="id">
        <body
          style={{
            margin: 0,
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#fff8eb",
            color: "#1f1d1b",
            fontFamily: "system-ui, sans-serif",
            textAlign: "center",
            padding: "24px",
          }}
        >
          <div style={{ maxWidth: 420 }}>
            <h1 style={{ fontSize: 32, margin: "0 0 12px" }}>Sedang memperbarui sistem</h1>
            <p style={{ margin: "0 0 24px", lineHeight: 1.6 }}>
              Sebentar lagi normal kembali. Mencoba memuat ulang otomatis ({attempt}/{maxAttempts})...
            </p>
            <button
              type="button"
              onClick={reset}
              style={{
                background: "#f28c28",
                color: "#1f1d1b",
                border: "1.5px solid #1f1d1b",
                borderRadius: 999,
                padding: "12px 24px",
                fontWeight: 700,
                fontSize: 16,
                cursor: "pointer",
              }}
            >
              Muat ulang sekarang
            </button>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff8eb",
          color: "#1f1d1b",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 32, margin: "0 0 12px" }}>
            Situs sedang bermasalah
          </h1>
          <p style={{ margin: "0 0 24px", lineHeight: 1.6 }}>
            Coba muat ulang. Kalau masih begini, hubungi admin dan sebutkan kode{" "}
            {error.digest ?? "tidak tersedia"}.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              background: "#f28c28",
              color: "#1f1d1b",
              border: "1.5px solid #1f1d1b",
              borderRadius: 999,
              padding: "12px 24px",
              fontWeight: 700,
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            Coba lagi
          </button>
        </div>
      </body>
    </html>
  );
}
