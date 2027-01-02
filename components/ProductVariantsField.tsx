"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ProductVariantDisplay } from "@/types/product";

export const MAX_PRODUCT_VARIANTS = 40;

type VariantFields = {
  hasVariants: boolean;
  variantOption1Name: string;
  variantOption2Name: string;
  variants: ProductVariantDisplay[];
};

type ProductVariantsFieldProps = VariantFields & {
  onChange: (next: VariantFields) => void;
  disabled?: boolean;
};

const emptyVariant: ProductVariantDisplay = {
  option1: "",
  option2: "",
  price: 0,
  stock: 0,
};

// Dipakai bersama di form tambah & edit produk: toggle "punya varian?", nama
// 2 jenis varian (misal Warna & Ukuran), lalu baris-baris kombinasi dengan
// harga & stok sendiri. Kalau dipakai, harga & stok utama produk dihitung
// ulang di server dari isi baris-baris ini (lihat lib/action.ts).
const ProductVariantsField = ({
  hasVariants,
  variantOption1Name,
  variantOption2Name,
  variants,
  onChange,
  disabled,
}: ProductVariantsFieldProps) => {
  const emit = (patch: Partial<VariantFields>) =>
    onChange({ hasVariants, variantOption1Name, variantOption2Name, variants, ...patch });

  const updateVariant = (index: number, patch: Partial<ProductVariantDisplay>) => {
    emit({
      variants: variants.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    });
  };

  const removeVariant = (index: number) => {
    emit({ variants: variants.filter((_, i) => i !== index) });
  };

  const addVariant = () => {
    if (variants.length >= MAX_PRODUCT_VARIANTS) return;
    emit({ variants: [...variants, { ...emptyVariant }] });
  };

  return (
    <div className="space-y-4 rounded-3xl border-[1.5px] border-ink/15 bg-card p-6">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-extrabold">Produk ini punya varian?</span>
          <span className="block text-xs text-muted-foreground">
            Misalnya warna atau ukuran, dengan harga & stok sendiri-sendiri.
          </span>
        </span>
        <input
          type="checkbox"
          checked={hasVariants}
          onChange={(e) => {
            const checked = e.target.checked;
            emit({
              hasVariants: checked,
              variants: checked && variants.length === 0 ? [{ ...emptyVariant }] : variants,
            });
          }}
          disabled={disabled}
          className="size-5 accent-brand-600"
        />
      </label>

      {hasVariants && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="ml-2 text-xs font-bold text-muted-foreground">
                Nama varian 1 (wajib)
              </label>
              <input
                type="text"
                value={variantOption1Name}
                onChange={(e) => emit({ variantOption1Name: e.target.value })}
                placeholder="Contoh: Warna"
                disabled={disabled}
                className="w-full rounded-2xl bg-crust px-5 py-3 font-bold outline-none focus:ring-2 ring-brand-500/20"
              />
            </div>
            <div className="space-y-1">
              <label className="ml-2 text-xs font-bold text-muted-foreground">
                Nama varian 2 (opsional)
              </label>
              <input
                type="text"
                value={variantOption2Name}
                onChange={(e) => emit({ variantOption2Name: e.target.value })}
                placeholder="Contoh: Ukuran"
                disabled={disabled}
                className="w-full rounded-2xl bg-crust px-5 py-3 font-bold outline-none focus:ring-2 ring-brand-500/20"
              />
            </div>
          </div>

          <div className="space-y-3">
            {variants.map((v, i) => (
              <div
                key={i}
                className="grid grid-cols-2 gap-3 rounded-2xl bg-crust p-4 sm:grid-cols-5 sm:items-end"
              >
                <div className="space-y-1">
                  <label className="ml-1 text-[11px] font-bold text-muted-foreground">
                    {variantOption1Name || "Varian 1"}
                  </label>
                  <input
                    type="text"
                    value={v.option1 ?? ""}
                    onChange={(e) => updateVariant(i, { option1: e.target.value })}
                    placeholder="Merah"
                    disabled={disabled}
                    className="w-full rounded-xl bg-background px-3 py-2 font-semibold outline-none focus:ring-2 ring-brand-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="ml-1 text-[11px] font-bold text-muted-foreground">
                    {variantOption2Name || "Varian 2 (opsional)"}
                  </label>
                  <input
                    type="text"
                    value={v.option2 ?? ""}
                    onChange={(e) => updateVariant(i, { option2: e.target.value })}
                    placeholder="M"
                    disabled={disabled || !variantOption2Name}
                    className="w-full rounded-xl bg-background px-3 py-2 font-semibold outline-none focus:ring-2 ring-brand-500/20 disabled:opacity-40"
                  />
                </div>
                <div className="space-y-1">
                  <label className="ml-1 text-[11px] font-bold text-muted-foreground">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    value={v.price}
                    onChange={(e) => updateVariant(i, { price: Number(e.target.value) })}
                    disabled={disabled}
                    className="w-full rounded-xl bg-background px-3 py-2 font-semibold outline-none focus:ring-2 ring-brand-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="ml-1 text-[11px] font-bold text-muted-foreground">
                    Stok
                  </label>
                  <input
                    type="number"
                    value={v.stock}
                    onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })}
                    disabled={disabled}
                    className="w-full rounded-xl bg-background px-3 py-2 font-semibold outline-none focus:ring-2 ring-brand-500/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeVariant(i)}
                  disabled={disabled || variants.length <= 1}
                  className="flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-ink/15 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={14} /> Hapus
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addVariant}
            disabled={disabled || variants.length >= MAX_PRODUCT_VARIANTS}
            className="flex items-center gap-1.5 rounded-full border-[1.5px] border-ink/20 px-4 py-2 text-sm font-bold transition-colors hover:bg-brand-200/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={16} /> Tambah varian
          </button>

          <p className="ml-2 text-xs text-muted-foreground">
            Harga & stok utama produk otomatis dihitung dari baris-baris di atas
            (harga termurah, stok dijumlah).
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductVariantsField;
