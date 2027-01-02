"use client";

import {
  deleteFromCloudinary,
  uploadToCloudinarySigned,
} from "@/lib/cloudinary";
import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

export const MAX_PRODUCT_IMAGES = 4;

type ProductImagesFieldProps = {
  images: string[];
  onChange: (images: string[]) => void;
  disabled?: boolean;
};

// Dipakai bersama di form tambah & edit produk: unggah sampai 4 foto,
// foto pertama otomatis jadi sampul yang tampil di etalase.
const ProductImagesField = ({
  images,
  onChange,
  disabled,
}: ProductImagesFieldProps) => {
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // supaya file yang sama bisa dipilih lagi nanti

    if (!file) return;
    if (images.length >= MAX_PRODUCT_IMAGES) return;

    toast.promise(
      async () => {
        const url = await uploadToCloudinarySigned({
          file,
          folder: "umkm",
          resourceType: "image",
        });

        onChange([...images, url]);
      },
      {
        loading: "Mengunggah foto...",
        success: "Foto berhasil diupload!",
        error: (err) => err.message,
      },
    );
  };

  const handleDelete = (url: string) => {
    toast.promise(
      async () => {
        await deleteFromCloudinary({ url, resourceType: "image" });
        onChange(images.filter((img) => img !== url));
      },
      {
        loading: "Menghapus foto...",
        success: "Foto berhasil dihapus.",
        error: (err) => err.message,
      },
    );
  };

  const slots = Array.from({ length: MAX_PRODUCT_IMAGES });

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {slots.map((_, i) => {
          const url = images[i];

          if (url) {
            return (
              <div
                key={url}
                className="group relative aspect-square overflow-hidden rounded-2xl border-[1.5px] border-ink bg-crust"
              >
                <Image
                  src={url}
                  alt={`Foto produk ${i + 1}`}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {i === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold text-white">
                    Sampul
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(url)}
                  disabled={disabled}
                  className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100 disabled:pointer-events-none disabled:opacity-0"
                  aria-label="Hapus foto"
                >
                  <X size={14} />
                </button>
              </div>
            );
          }

          if (i === images.length && !disabled) {
            return (
              <label
                key="dropzone"
                className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-4 border-dashed border-ink/15 text-center transition-colors hover:border-brand-200"
              >
                <ImagePlus size={24} className="text-brand-600" />
                <span className="px-2 text-xs font-bold text-muted-foreground">
                  {images.length === 0 ? "Foto utama" : "Tambah foto"}
                </span>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleUpload}
                  disabled={disabled}
                />
              </label>
            );
          }

          return (
            <div
              key={`kosong-${i}`}
              className="aspect-square rounded-2xl border-[1.5px] border-dashed border-ink/10"
            />
          );
        })}
      </div>
      <p className="ml-2 text-xs text-muted-foreground">
        Minimal 1, maksimal {MAX_PRODUCT_IMAGES} foto. Foto pertama jadi
        sampul produk.
      </p>
    </div>
  );
};

export default ProductImagesField;
