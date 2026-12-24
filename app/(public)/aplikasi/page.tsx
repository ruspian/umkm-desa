import type { Metadata } from "next";
import Link from "next/link";
import { Download, Smartphone } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Pasang aplikasi Android" };

const STEPS = [
  "Tekan tombol Unduh di atas, lalu tunggu berkasnya selesai terunduh.",
  "Buka berkas yang baru diunduh (biasanya ada di notifikasi atau folder Unduhan).",
  "Kalau HP bertanya, izinkan pemasangan dari sumber ini. Android meminta izin itu untuk setiap aplikasi di luar Play Store.",
  "Tekan Pasang, lalu buka aplikasinya dari layar utama.",
];

export default async function AplikasiPage() {
  const { siteName, apkUrl } = await getSiteSettings();

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <h1
        data-reveal
        className="font-display text-4xl font-extrabold tracking-tight text-balance"
      >
        Pasang aplikasi {siteName}
      </h1>
      <p className="mt-3 text-muted-foreground">
        Belanja dan kelola toko dari layar utama HP, tanpa membuka browser. Isinya
        sama dengan situs, jadi pembaruan ikut otomatis.
      </p>

      {apkUrl ? (
        <a
          href={apkUrl}
          className="pop-btn mt-8 inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-4 text-lg font-bold text-ink-fixed"
        >
          <Download size={20} /> Unduh untuk Android
        </a>
      ) : (
        <p className="pop-card mt-8 rounded-3xl bg-card p-6 text-muted-foreground">
          Aplikasi belum tersedia untuk diunduh. Coba lagi nanti.
        </p>
      )}

      <section data-reveal className="pop-card mt-10 rounded-3xl bg-card p-6 md:p-8">
        <h2 className="font-display text-xl font-extrabold">Cara memasang</h2>
        <ol className="mt-4 space-y-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-brand-100 text-sm font-bold">
                {i + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 flex items-start gap-3 rounded-3xl border-[1.5px] border-ink/15 p-6">
        <Smartphone className="mt-0.5 shrink-0 text-brand-700" size={22} />
        <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <p>
            Aplikasi ini hanya untuk Android. Di iPhone, buka situs lewat Safari lalu
            pilih Bagikan, kemudian Tambah ke Layar Utama.
          </p>
          <p>
            Kalau HP menampilkan peringatan karena aplikasi dipasang di luar Play
            Store, itu normal untuk berkas APK yang diunduh langsung. Pasang hanya
            dari halaman ini.
          </p>
          <p>
            Ada kendala?{" "}
            <Link href="/faq" className="font-bold text-foreground underline decoration-brand-500 decoration-2 underline-offset-4">
              Buka pusat bantuan
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
