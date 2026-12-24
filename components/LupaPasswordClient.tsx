"use client";

import { useState, useTransition } from "react";
import { MailCheck, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FormError,
  FormFrame,
  FormLink,
} from "@/components/halaman-form/FormFrame";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";
import { RequestPasswordResetEmail } from "@/lib/action";

// Kalau email sudah diatur, link reset dikirim otomatis ke email pengguna.
// Kalau belum, pengguna meminta link ke admin lewat WhatsApp, lalu admin
// membuatkannya dari menu Pengguna.
const LupaPasswordClient = ({ mailEnabled }: { mailEnabled: boolean }) => {
  const { siteName, adminWa } = useSite();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const message = `Halo Admin ${siteName}, saya lupa password. Mohon dikirimkan link reset password.${
    email.trim() ? ` Email akun saya: ${email.trim()}` : ""
  }`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      const res = await RequestPasswordResetEmail({ email });

      if (res.success) setSentMessage(res.message);
      else setError(res.message);
    });
  };

  const footer = (
    <>
      Ingat passwordnya? <FormLink href="/login">Masuk</FormLink>
    </>
  );

  if (mailEnabled) {
    return (
      <FormFrame
        title="Lupa password"
        description="Masukkan email akunmu. Kami kirim link untuk membuat password baru. Link berlaku 1 jam dan hanya bisa dipakai sekali."
        footer={footer}
      >
        {sentMessage ? (
          <p className="flex items-start gap-3 rounded-2xl border-[1.5px] border-ink bg-brand-100 p-4 text-sm font-semibold">
            <MailCheck size={20} className="mt-0.5 shrink-0" />
            {sentMessage}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <FormError message={error} />}
            <div>
              <Label htmlFor="email">Email akun kamu</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="kamu@contoh.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={isPending || !email.trim()}
              className="pop-btn inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 font-bold text-ink-fixed disabled:opacity-50"
            >
              {isPending ? "Mengirim..." : "Kirim link reset"}
            </button>
          </form>
        )}
      </FormFrame>
    );
  }

  return (
    <FormFrame
      title="Lupa password"
      description={`Hubungi admin ${siteName} lewat WhatsApp. Admin akan mengirim link untuk membuat password baru. Link berlaku 1 jam dan hanya bisa dipakai sekali.`}
      footer={footer}
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="email">Email akun kamu</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="kamu@contoh.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {adminWa ? (
          <a
            href={buildWaLink(adminWa, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="pop-btn inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 font-bold text-ink-fixed"
          >
            <MessageCircle size={18} /> Hubungi admin lewat WhatsApp
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">
            Kontak admin belum diatur. Silakan hubungi admin secara langsung.
          </p>
        )}
      </div>
    </FormFrame>
  );
};

export default LupaPasswordClient;
