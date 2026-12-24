"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackageCheck } from "lucide-react";

type Result = { success: boolean; message: string };

// Tombol "Barang sudah saya terima". Aksinya dikirim dari server component
// sebagai fungsi yang sudah mengikat id/kunci pesanan.
export default function ReceiveButton({
  action,
  label = "Barang sudah saya terima",
}: {
  action: () => Promise<Result>;
  label?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const res = await action();
          if (res.success) {
            toast.success(res.message);
            router.refresh();
          } else {
            toast.error(res.message);
          }
        })
      }
      className="pop-btn inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-ink-fixed disabled:opacity-50"
    >
      <PackageCheck size={18} />
      {isPending ? "Menyimpan..." : label}
    </button>
  );
}
