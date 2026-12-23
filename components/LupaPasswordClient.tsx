"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormLink, FormFrame } from "@/components/halaman-form/FormFrame";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";

// Tidak ada email otomatis: user minta link reset ke admin lewat WhatsApp,
// admin membuatkan link dari menu Pengguna lalu mengirimnya balik.
const LupaPasswordClient = () => {
  const { siteName, adminWa } = useSite();
  const [email, setEmail] = useState("");

  const message = `Halo Admin ${siteName}, saya lupa password. Mohon dikirimkan link reset password.${
    email.trim() ? ` Email akun saya: ${email.trim()}` : ""
  }`;

  return (
    <FormFrame
      title="Lupa password"
      description={`Hubungi admin ${siteName} lewat WhatsApp. Admin akan mengirim link untuk membuat password baru. Link berlaku 1 jam dan hanya bisa dipakai sekali.`}
      footer={
        <>
          Ingat passwordnya? <FormLink href="/login">Masuk</FormLink>
        </>
      }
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
