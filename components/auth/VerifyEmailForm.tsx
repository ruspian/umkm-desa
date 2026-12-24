"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MailCheck } from "lucide-react";
import { FormError } from "@/components/halaman-form/FormFrame";
import { VerifyEmailWithToken } from "@/lib/action";

const VerifyEmailForm = ({ token }: { token: string }) => {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleVerify = () => {
    setError("");

    startTransition(async () => {
      const res = await VerifyEmailWithToken(token);

      if (!res.success) {
        setError(res.message);
        return;
      }

      toast.success(res.message);
      router.push("/");
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {error && <FormError message={error} />}
      <button
        type="button"
        onClick={handleVerify}
        disabled={isPending}
        className="pop-btn inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 font-bold text-ink-fixed disabled:opacity-50"
      >
        <MailCheck size={18} />
        {isPending ? "Memverifikasi..." : "Verifikasi email saya"}
      </button>
    </div>
  );
};

export default VerifyEmailForm;
