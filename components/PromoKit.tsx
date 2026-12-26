"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Copy, Download, Printer, Send, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  getNativeShare,
  isShareCancelled,
  shareImageNative,
} from "@/lib/native-share";
import { useInApp } from "@/lib/use-in-app";
import { buildWaShareLink } from "@/lib/wa";
import { PROMO_SIZES, renderPromoCard, type PromoFormat } from "@/lib/promo-card";
import type { PromoCaption, PromoCardInput } from "@/lib/promo";

// Satu kartu promosi lengkap dengan teks pendampingnya. Halaman penjual hanya
// punya satu kartu (tokonya); halaman admin punya beberapa untuk sasaran berbeda.
export type PromoCardSpec = {
  id: string;
  // nama tab sasaran, mis. "Untuk pembeli"; hanya tampil kalau kartunya lebih dari satu
  label: string;
  // dasar nama berkas unduhan
  fileBase: string;
  alt: string;
  input: PromoCardInput;
  captions: PromoCaption[];
  captionsHint: string;
  tips: { title: string; items: string[] };
};

type PromoKitProps = { cards: PromoCardSpec[] };

// `key` = kartu + ukuran, supaya gambar kartu lain tidak tampil sesaat saat berpindah tab
type RenderedCard = { key: string; blob: Blob; url: string };

const FORMATS: { id: PromoFormat; label: string; hint: string; file: string }[] = [
  {
    id: "story",
    label: "Status WA",
    hint: "Ukuran layar penuh untuk status WhatsApp dan grup.",
    file: "status",
  },
  {
    id: "print",
    label: "Cetak A5",
    hint: "Ukuran A5. Di kertas A4, pilih skala sesuaikan halaman saat mencetak.",
    file: "cetak-a5",
  },
];

const subscribeNothing = () => () => {};

// Berbagi berkas lewat lembar bagikan HP (Web Share API) tidak ada di semua browser
const useCanShareFiles = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => {
      if (typeof navigator.canShare !== "function") return false;
      const probe = new File([""], "kartu.png", { type: "image/png" });
      return navigator.canShare({ files: [probe] });
    },
    () => false,
  );

// Di aplikasi Android, gambar dibagikan lewat lembar bagikan bawaan HP
const useNativeShare = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => getNativeShare() !== null,
    () => false,
  );

const downloadBlobUrl = (url: string, fileName: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
};

// Cetak lewat iframe tersembunyi supaya yang tercetak hanya kartunya, tanpa menu dasbor
const printImage = (url: string) => {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.append(frame);

  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    return;
  }

  const style = doc.createElement("style");
  style.textContent =
    "@page{size:A5;margin:0}html,body{margin:0}img{display:block;width:148mm;height:210mm}";
  const img = doc.createElement("img");
  doc.head.append(style);
  doc.body.append(img);

  img.onload = () => {
    win.focus();
    win.print();
    // beri waktu dialog cetak membaca isinya sebelum iframe dibuang
    window.setTimeout(() => frame.remove(), 60_000);
  };
  img.onerror = () => frame.remove();
  img.src = url;
};

const PromoKit = ({ cards }: PromoKitProps) => {
  const inApp = useInApp();
  const canShareFiles = useCanShareFiles();
  const nativeShare = useNativeShare();
  const [cardId, setCardId] = useState(cards[0]?.id);
  const spec = cards.find((item) => item.id === cardId) ?? cards[0];
  const { input, captions } = spec;
  const [format, setFormat] = useState<PromoFormat>("story");
  const [card, setCard] = useState<RenderedCard | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const renderKey = `${spec.id}:${format}`;

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    renderPromoCard(format, input)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setCard({ key: renderKey, blob, url: objectUrl });
        setFailedKey(null);
      })
      .catch(() => {
        if (!cancelled) setFailedKey(renderKey);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [format, input, renderKey]);

  const current = FORMATS.find((f) => f.id === format) ?? FORMATS[0];
  const ready = card?.key === renderKey ? card : null;
  const failed = failedKey === renderKey;
  const size = PROMO_SIZES[format];
  const fileName = `kartu-${spec.fileBase}-${current.file}.png`;

  const handleDownload = () => {
    if (ready) downloadBlobUrl(ready.url, fileName);
  };

  const handleShareNative = async () => {
    if (!ready) return;

    try {
      await shareImageNative(ready.blob, fileName, captions[0]?.text);
    } catch (error) {
      if (isShareCancelled(error)) return;
      toast.error("Gambar tidak bisa dibagikan. Coba lagi atau buka lewat Chrome.");
    }
  };

  const handleShareImage = async () => {
    if (!ready) return;
    const file = new File([ready.blob], fileName, { type: "image/png" });

    try {
      await navigator.share({ files: [file], text: captions[0]?.text });
    } catch (error) {
      // menutup lembar bagikan bukan kesalahan
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Gambar tidak bisa dibagikan dari sini. Unduh dulu lalu kirim dari galeri.");
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Teks disalin.");
    } catch {
      toast.error("Tidak bisa menyalin otomatis. Tekan lama teksnya untuk menyalin.");
    }
  };

  const handleSendWa = (text: string) => {
    window.open(buildWaShareLink(text), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <section aria-label="Pratinjau kartu" className="space-y-4">
        {cards.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sasaran kartu">
            {cards.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === spec.id}
                onClick={() => setCardId(item.id)}
                className={`rounded-2xl border border-ink px-4 py-2 text-sm font-bold transition-colors ${
                  item.id === spec.id
                    ? "bg-brand-500 text-ink-fixed"
                    : "bg-white text-foreground hover:bg-crust"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          {FORMATS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === format}
              onClick={() => setFormat(item.id)}
              className={`rounded-full border border-ink px-4 py-2 text-sm font-bold transition-colors ${
                item.id === format
                  ? "bg-ink-fixed text-cream"
                  : "bg-white text-foreground hover:bg-crust"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="pop-card overflow-hidden rounded-3xl bg-white p-3">
          {ready ? (
            // eslint-disable-next-line @next/next/no-img-element -- gambar lokal dari canvas (blob), tidak lewat optimasi Next
            <img
              src={ready.url}
              width={size.width}
              height={size.height}
              alt={spec.alt}
              className="h-auto w-full rounded-2xl"
            />
          ) : (
            <div
              role="status"
              style={{ aspectRatio: `${size.width} / ${size.height}` }}
              className="flex w-full items-center justify-center rounded-2xl bg-crust px-6 text-center text-sm font-medium text-muted-foreground"
            >
              {failed
                ? "Kartu gagal dibuat di browser ini. Coba muat ulang halaman."
                : "Menyiapkan kartu…"}
            </div>
          )}
        </div>

        <p className="text-sm font-medium text-muted-foreground">{current.hint}</p>

        <div className="flex flex-wrap gap-3">
          {nativeShare ? (
            <button
              type="button"
              onClick={handleShareNative}
              disabled={!ready}
              className="pop-btn inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-5 py-3 text-sm font-bold text-ink-fixed disabled:opacity-50"
            >
              <Share2 size={16} /> Bagikan atau simpan gambar
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDownload}
              disabled={!ready}
              className="pop-btn inline-flex items-center gap-2 rounded-2xl bg-brand-500 px-5 py-3 text-sm font-bold text-ink-fixed disabled:opacity-50"
            >
              <Download size={16} /> Unduh gambar
            </button>
          )}

          {canShareFiles && !nativeShare && (
            <button
              type="button"
              onClick={handleShareImage}
              disabled={!ready}
              className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
            >
              <Share2 size={16} /> Bagikan gambar
            </button>
          )}

          {format === "print" && !nativeShare && (
            <button
              type="button"
              onClick={() => ready && printImage(ready.url)}
              disabled={!ready}
              className="inline-flex items-center gap-2 rounded-2xl bg-gray-100 px-5 py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50"
            >
              <Printer size={16} /> Cetak
            </button>
          )}
        </div>

        {inApp && !nativeShare && (
          <p className="rounded-2xl bg-crust p-4 text-sm font-medium text-foreground">
            Kalau tombol unduh tidak bekerja di aplikasi, buka halaman ini lewat
            Chrome di HP atau komputer, atau pasang aplikasi AsliSini versi
            terbaru.
          </p>
        )}
      </section>

      <section aria-label="Teks siap kirim" className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Teks siap kirim</h2>
          <p className="mt-1 font-medium text-muted-foreground">
            {spec.captionsHint}
          </p>
        </div>

        {captions.map((caption) => (
          <article
            key={caption.id}
            className="pop-card space-y-3 rounded-3xl bg-white p-5"
          >
            <h3 className="text-sm font-bold text-muted-foreground">{caption.label}</h3>
            <p className="whitespace-pre-line break-words font-medium text-foreground">
              {caption.text}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy(caption.text)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-2.5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-200"
              >
                <Copy size={16} /> Salin
              </button>
              <button
                type="button"
                onClick={() => handleSendWa(caption.text)}
                className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-700"
              >
                <Send size={16} /> Kirim lewat WA
              </button>
            </div>
          </article>
        ))}

        <div className="rounded-3xl bg-crust p-5">
          <h3 className="font-bold text-foreground">{spec.tips.title}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-foreground">
            {spec.tips.items.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default PromoKit;
