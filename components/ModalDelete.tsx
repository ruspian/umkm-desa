"use client";

import { Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ModalDeleteProps } from "@/types/product";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type ModalDeleteExtraProps = ModalDeleteProps & {
  // bawaan: "Hapus produk?" dan peringatan umum
  title?: string;
  description?: ReactNode;
};

export default function ModalDelete({
  onConfirm,
  name,
  title = "Hapus data ini?",
  description,
}: ModalDeleteExtraProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
      setIsOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        title="Hapus"
        aria-label={`Hapus ${name}`}
        onClick={() => setIsOpen(true)}
        className="flex size-10 items-center justify-center rounded-xl text-cabai-600 transition-all hover:bg-cabai-600 hover:text-white"
      >
        <Trash2 size={18} />
      </button>

      <ConfirmDialog
        open={isOpen}
        tone="danger"
        title={title}
        description={
          description ?? (
            <>
              Kamu yakin ingin menghapus{" "}
              <span className="font-bold text-foreground">&quot;{name}&quot;</span>
              ? Data yang dihapus tidak bisa dikembalikan.
            </>
          )
        }
        confirmLabel="Ya, hapus"
        loadingLabel="Menghapus..."
        loading={loading}
        onConfirm={handleDelete}
        onCancel={() => setIsOpen(false)}
      />
    </>
  );
}
