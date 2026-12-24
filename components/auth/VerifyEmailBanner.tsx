"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { MailWarning } from "lucide-react";
import { ResendVerificationEmail } from "@/lib/action";

// Pengingat untuk akun yang emailnya belum diverifikasi
const VerifyEmailBanner = () => {
  const [isPending, startTransition] = useTransition();

  const handleResend = () =>
    startTransition(async () => {
      const res = await ResendVerificationEmail();
      if (res.success) toast.success(res.message);
      else toast.error(res.message);
    });

  return (
    <div className="border-b-[1.5px] border-ink bg-brand-100 px-4 py-2.5 text-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <span className="inline-flex items-center gap-2 font-semibold">
          <MailWarning size={16} /> Email kamu belum diverifikasi.
        </span>
        <button
          type="button"
          onClick={handleResend}
          disabled={isPending}
          className="font-bold underline decoration-2 underline-offset-4 disabled:opacity-50"
        >
          {isPending ? "Mengirim..." : "Kirim ulang email verifikasi"}
        </button>
      </div>
    </div>
  );
};

export default VerifyEmailBanner;
