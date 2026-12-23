"use client";

import { useId, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { CreatePasswordResetLink } from "@/lib/action";
import { buildWaLink, normalizeWa } from "@/lib/wa";
import { useSite } from "@/providers/siteProvider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Modal } from "@/components/Modal";

type ResetPasswordButtonProps = {
  userId: string;
  name: string;
  // dipakai bila akun pemilik belum punya nomor WhatsApp
  fallbackWa?: string | null;
  // icon: tombol ikon di tabel, full: tombol bertulisan
  variant?: "icon" | "full";
};

type ResetResult = { url: string; name: string; wa: string };

// Admin membuat link reset password, lalu mengirimnya lewat WhatsApp atau
// menyalinnya. Link hanya tampil sekali.
export const ResetPasswordButton = ({
  userId,
  name,
  fallbackWa,
  variant = "icon",
}: ResetPasswordButtonProps) => {
  const { siteName } = useSite();
  const resultTitleId = useId();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ResetResult | null>(null);

  const handleCreate = async () => {
    setBusy(true);
    try {
      const res = await CreatePasswordResetLink(userId);

      if (!res.success || !res.url) {
        toast.error(res.message);
        return;
      }

      setResult({
        url: res.url,
        name: res.name ?? name,
        wa: res.whatsapp || normalizeWa(fallbackWa),
      });
    } catch {
      toast.error("Gagal membuat link reset. Coba lagi.");
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  };

  const copyLink = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.url);
      toast.success("Link disalin.");
    } catch {
      toast.error("Gagal menyalin. Tekan lama pada link lalu salin manual.");
    }
  };

  const sendViaWa = () => {
    if (!result) return;
    const message = `Halo ${result.name}, ini link untuk membuat password baru di ${siteName} (berlaku 1 jam, sekali pakai): ${result.url}`;
    window.open(buildWaLink(result.wa, message), "_blank");
  };

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          title="Reset password"
          aria-label={`Reset password ${name}`}
          onClick={() => setConfirmOpen(true)}
          className="rounded-2xl bg-crust p-3 text-muted-foreground transition-colors hover:text-brand-600"
        >
          <KeyRound size={18} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
        >
          <KeyRound size={18} /> Reset password pemilik
        </button>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Reset password?"
        description={
          <>
            Buat link untuk{" "}
            <span className="font-bold text-foreground">{name}</span> membuat
            password baru. Link reset lama miliknya tidak berlaku lagi.
          </>
        }
        confirmLabel="Buat link"
        loadingLabel="Membuat..."
        loading={busy}
        onConfirm={handleCreate}
        onCancel={() => setConfirmOpen(false)}
      />

      <Modal
        open={result !== null}
        onClose={() => setResult(null)}
        labelledBy={resultTitleId}
      >
        <div className="space-y-2 text-center">
          <h2 id={resultTitleId} className="text-2xl font-bold text-foreground">
            Link reset siap
          </h2>
          <p className="text-sm text-muted-foreground">
            Kirim ke {result?.name}. Berlaku 1 jam, hanya bisa dipakai sekali,
            dan tidak akan ditampilkan lagi setelah ditutup.
          </p>
        </div>

        <input
          readOnly
          value={result?.url ?? ""}
          aria-label="Link reset password"
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-2xl bg-crust px-4 py-3 text-xs font-medium text-gray-700 outline-none"
        />

        <div className="flex flex-col gap-3">
          {result?.wa && (
            <button
              type="button"
              onClick={sendViaWa}
              className="rounded-2xl bg-green-600 py-4 font-bold text-white transition-all hover:bg-green-700"
            >
              Kirim via WhatsApp
            </button>
          )}
          <button
            type="button"
            onClick={copyLink}
            className="rounded-2xl bg-gray-100 py-4 font-bold text-foreground transition-all hover:bg-gray-200"
          >
            Salin link
          </button>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="py-2 text-sm font-bold text-muted-foreground hover:text-foreground"
          >
            Tutup
          </button>
        </div>
      </Modal>
    </>
  );
};
