"use client";

import { toast } from "sonner";
import { CreatePasswordResetLink } from "@/lib/action";
import { buildWaLink, normalizeWa } from "@/lib/wa";
import { useSite } from "@/providers/siteProvider";

// Admin membuat link reset password untuk satu user, lalu mengirimnya lewat
// WhatsApp atau menyalinnya. Link hanya tampil sekali.
export const useResetPasswordLink = () => {
  const { siteName } = useSite();

  return async (userId: string, name: string, fallbackWa?: string | null) => {
    if (!userId) return;

    if (
      !window.confirm(
        `Buat link reset password untuk ${name}? Link lama miliknya tidak berlaku lagi.`,
      )
    ) {
      return;
    }

    const res = await CreatePasswordResetLink(userId);

    if (!res.success || !res.url) {
      toast.error(res.message);
      return;
    }

    const url = res.url;
    const wa = res.whatsapp || normalizeWa(fallbackWa);
    const message = `Halo ${res.name}, ini link untuk membuat password baru di ${siteName} (berlaku 1 jam, sekali pakai): ${url}`;

    const copyLink = async () => {
      try {
        await navigator.clipboard.writeText(url);
        toast.success("Link disalin.");
      } catch {
        window.prompt("Salin link ini:", url);
      }
    };

    toast.success(`Link reset untuk ${name} siap`, {
      description: "Berlaku 1 jam dan hanya bisa dipakai sekali.",
      duration: Infinity,
      closeButton: true,
      action: wa
        ? {
            label: "Kirim via WA",
            onClick: () => window.open(buildWaLink(wa, message), "_blank"),
          }
        : { label: "Salin link", onClick: copyLink },
      cancel: wa ? { label: "Salin link", onClick: copyLink } : undefined,
    });
  };
};
