"use client";

import { EditProduct } from "@/lib/action";
import { KategoriIcon, KategoriType } from "@/types/category";
import { EditProductProps, ProductType } from "@/types/product";
import { Hash, Type, CirclePercent, CirclePile, ChevronDown, ListTodo } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import ProductImagesField from "./ProductImagesField";
import ProductVariantsField from "./ProductVariantsField";
import { variantPlaceholderPriceStock } from "@/lib/variant-helpers";

export default function EditProductClient({
  product,
  verified,
}: EditProductProps) {
  const [formData, setFormData] = useState<ProductType>({
    id: product.id || "",
    nama: product.nama || "",
    description: product.description || "",
    category: product.category || ("Semua" as KategoriType),
    price: product.price || 0,
    images: product.images || [],
    discount: product.discount || 0,
    stock: product.stock || 0,
    hasVariants: product.hasVariants ?? false,
    variantOption1Name: product.variantOption1Name ?? "",
    variantOption2Name: product.variantOption2Name ?? "",
    variants: product.variants ?? [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const handleChangeInput = (name: string, value: unknown) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      formData.images.length === 0 ||
      !formData.nama ||
      (!formData.hasVariants && (!formData.price || !formData.stock))
    ) {
      toast.warning("Data belum lengkap!");
      return;
    }
    toast.promise(
      async () => {
        setIsSubmitting(true);
        const payload = {
          ...formData,
          ...(formData.hasVariants
            ? variantPlaceholderPriceStock(formData.variants ?? [])
            : {}),
          slug: product.slug,
        };

        const result = await EditProduct(payload);

        if (!result.success) {
          setIsSubmitting(false);
          throw new Error(result.message || "Terjadi kesalahan!");
        }

        router.push("/toko/produk-saya");
        setIsSubmitting(false);
        return result;
      },
      {
        loading: "Sedang menambahkan produk...",
        success: (res) => res.message,
        error: (err) => err.message,
      },
    );
  };

  return (
    <div className="p-8 md:p-12 max-w-4xl mx-auto space-y-10">
      <header>
        <h1 data-reveal className="font-display text-4xl font-bold tracking-tight">
          Edit Produk Saya
        </h1>
        <p className="text-muted-foreground font-medium mt-1">
          Pastikan foto produk cerah agar menarik minat pembeli.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className={!verified ? "opacity-60 grayscale-[0.5]" : ""}
      >
        <div className="rounded-3xl p-10 shadow-sm border-[1.5px] border-ink/15 space-y-8">
          <div className="space-y-4">
            <label className="text-xs font-bold text-muted-foreground ml-2">
              Foto Produk
            </label>

            <ProductImagesField
              images={formData.images}
              onChange={(images) => handleChangeInput("images", images)}
              disabled={isSubmitting || !verified}
            />
          </div>

          <ProductVariantsField
            hasVariants={formData.hasVariants ?? false}
            variantOption1Name={formData.variantOption1Name ?? ""}
            variantOption2Name={formData.variantOption2Name ?? ""}
            variants={formData.variants ?? []}
            onChange={(next) => setFormData((prev) => ({ ...prev, ...next }))}
            disabled={isSubmitting || !verified}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground ml-2">
                Nama Produk
              </label>
              <div className="relative">
                <Type
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"
                  size={20}
                />
                <input
                  type="text"
                  name="nama"
                  value={formData?.nama}
                  onChange={(e) => handleChangeInput("nama", e.target.value)}
                  placeholder="Keripik Singkong Pedas"
                  disabled={isSubmitting || !verified}
                  className="w-full pl-14 pr-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground ml-2">
                Harga (Rp){formData.hasVariants && " — otomatis dari varian"}
              </label>
              <div className="relative">
                <Hash
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"
                  size={20}
                />
                <input
                  type="number"
                  value={formData?.price}
                  onChange={(e) => handleChangeInput("price", e.target.value)}
                  placeholder="15000"
                  name="price"
                  className="w-full pl-14 pr-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20 disabled:opacity-50"
                  disabled={isSubmitting || !verified || formData.hasVariants}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground ml-2">
                Stok{formData.hasVariants && " — otomatis dari varian"}
              </label>
              <div className="relative">
                <CirclePile
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"
                  size={20}
                />
                <input
                  type="number"
                  value={formData?.stock}
                  onChange={(e) => handleChangeInput("stock", e.target.value)}
                  placeholder="10"
                  name="stock"
                  className="w-full pl-14 pr-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20 disabled:opacity-50"
                  disabled={isSubmitting || !verified || formData.hasVariants}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground ml-2">
                Diskon
              </label>
              <div className="relative">
                <CirclePercent
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"
                  size={20}
                />
                <input
                  type="number"
                  value={formData?.discount}
                  onChange={(e) =>
                    handleChangeInput("discount", e.target?.value)
                  }
                  name="discount"
                  placeholder="10"
                  className="w-full pl-14 pr-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
                  disabled={isSubmitting || !verified}
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-muted-foreground ml-2">
                Kategori Produk
              </label>
              <div className="relative group">
                <ListTodo
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"
                  size={20}
                />
                <select
                  value={formData.category}
                  onChange={(e) =>
                    handleChangeInput("category", e.target.value)
                  }
                  name="category"
                  className="w-full pl-14 pr-10 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20 appearance-none cursor-pointer transition-all hover:bg-gray-100 text-foreground"
                  disabled={isSubmitting || !verified}
                >
                  {KategoriIcon.map((item) => (
                    <option
                      key={item.name}
                      value={item.name === "Semua" ? "" : item.name}
                      className="font-bold py-2"
                    >
                      {item.name === "Semua" ? "Pilih Kategori" : item.name}
                    </option>
                  ))}
                </select>

                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                  <ChevronDown size={18} strokeWidth={3} />
                </div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-muted-foreground ml-2">
                Deskripsi Produk
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  handleChangeInput("description", e.target.value)
                }
                name="description"
                rows={5}
                placeholder="Jelaskan bahan baku, berat, atau keunikan produk kamu..."
                className="w-full px-6 py-4 bg-crust border-none rounded-3xl font-bold outline-none focus:ring-2 ring-brand-500/20 resize-none"
                disabled={isSubmitting || !verified}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-5 bg-brand-600 text-white rounded-3xl font-bold text-lg hover:bg-brand-700 transition-all disabled:bg-brand-600/50 disabled:cursor-not-allowed"
            disabled={isSubmitting || !verified}
          >
            {!verified ? "Toko Belum Terverifikasi" : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
