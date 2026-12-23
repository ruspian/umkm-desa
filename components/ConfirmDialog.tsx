"use client";

import { useId, type ReactNode } from "react";
import { AlertCircle, HelpCircle } from "lucide-react";
import { Modal } from "@/components/Modal";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loadingLabel?: string;
  tone?: "default" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// Pengganti window.confirm
export const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  loadingLabel = "Memproses...",
  tone = "default",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => {
  const titleId = useId();
  const danger = tone === "danger";

  return (
    <Modal
      open={open}
      onClose={onCancel}
      labelledBy={titleId}
      dismissible={!loading}
    >
      <div
        className={`mx-auto flex size-20 items-center justify-center rounded-3xl ${danger ? "bg-red-100 text-red-600" : "bg-brand-100 text-brand-600"}`}
      >
        {danger ? <AlertCircle size={40} /> : <HelpCircle size={40} />}
      </div>

      <div className="space-y-2 text-center">
        <h2 id={titleId} className="text-2xl font-bold text-foreground">
          {title}
        </h2>
        <div className="text-sm text-muted-foreground">{description}</div>
      </div>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 rounded-2xl bg-gray-100 py-4 font-bold text-foreground transition-all hover:bg-gray-200 disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          autoFocus
          className={`flex-1 rounded-2xl py-4 font-bold text-white transition-all disabled:opacity-60 ${danger ? "bg-red-600 hover:bg-red-700" : "bg-brand-600 hover:bg-brand-700"}`}
        >
          {loading ? loadingLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
