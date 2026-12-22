"use client";

import { type ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  // false saat proses berjalan agar dialog tidak tertutup di tengah jalan
  dismissible?: boolean;
};

// Kerangka dialog: latar gelap, Escape menutup, klik di luar menutup
export const Modal = ({
  open,
  onClose,
  labelledBy,
  children,
  dismissible = true,
}: ModalProps) => {
  useEffect(() => {
    if (!open || !dismissible) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissible, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="w-full max-w-md space-y-6 rounded-3xl bg-white p-8 shadow-2xl"
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};
