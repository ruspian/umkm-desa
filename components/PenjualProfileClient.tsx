"use client";

import React, { useState } from "react";
import {
  Store,
  MapPin,
  Phone,
  Camera,
  Save,
  CheckCircle,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { TokoProps, TokoType } from "@/types/toko";
import { toast } from "sonner";
import {
  deleteFromCloudinary,
  uploadToCloudinarySigned,
} from "@/lib/cloudinary";
import Image from "next/image";
import { CreateToko } from "@/lib/action";
import { useRouter } from "next/navigation";
import { tokoSchema } from "@/lib/zod";
import {
  FULFILLMENT_HINT,
  FULFILLMENT_LABEL,
  FULFILLMENT_METHODS,
  normalizeFulfillment,
  type Fulfillment,
} from "@/lib/fulfillment";

export default function PenjualProfileClient({
  dataToko,
  verified,
}: TokoProps) {
  const [formData, setFormData] = useState<TokoType>({
    namaToko: dataToko?.namaToko || "",
    deskripsi: dataToko?.deskripsi || "",
    logo: dataToko?.logo || "",
    alamat: dataToko?.alamat || "",
    noWhatsapp: dataToko?.noWhatsapp || "",
    fulfillment: normalizeFulfillment(dataToko?.fulfillment),
    deliveryNote: dataToko?.deliveryNote || "",
  });

  const router = useRouter();

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Minimal satu cara terima harus tetap aktif, kalau tidak pembeli tidak bisa memesan
  const handleToggleFulfillment = (method: Fulfillment) => {
    const current = normalizeFulfillment(formData.fulfillment);
    const next = current.includes(method)
      ? current.filter((item) => item !== method)
      : [...current, method];

    if (next.length === 0) {
      toast.error("Pilih minimal satu cara terima barang.");
      return;
    }

    setFormData((prev) => ({ ...prev, fulfillment: normalizeFulfillment(next) }));
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    toast.promise(
      async () => {
        const url = await uploadToCloudinarySigned({
          file: file,
          folder: "umkm",
          resourceType: "image",
        });

        setFormData((prev) => ({
          ...prev,
          logo: url,
        }));
      },
      {
        loading: "Mengunggah logo...",
        success: "Logo berhasil diunggah!",
        error: (error) => error.message,
      },
    );
  };

  const handleDeleteLogo = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    toast.promise(
      async () => {
        await deleteFromCloudinary({
          url: formData.logo as string,
          resourceType: "image",
        });

        setFormData((prev) => ({
          ...prev,
          logo: "",
        }));
      },
      {
        loading: "Menghapus logo...",
        success: "Logo berhasil dihapus!",
        error: (error) => error.message,
      },
    );
  };

  const onSaveProfile = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    const validate = tokoSchema.safeParse(formData);

    if (!validate.success) {
      toast.error(
        validate.error.issues[0]?.message ?? "Data toko belum lengkap",
      );
      return;
    }

    const cleanData = validate.data;

    toast.promise(
      async () => {
        const result = await CreateToko(cleanData);

        if (!result.success) {
          throw new Error(result.message || "Gagal menyimpan profil toko");
        }

        router.refresh();
        return result;
      },
      {
        loading: "Menyimpan profil toko...",
        success: (res) => res.message,
        error: (error) => error.message,
      },
    );
  };

  return (
    <div className="p-4 md:p-10 max-w-300 mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 data-reveal className="font-display text-4xl font-bold tracking-tight">
            Profil Toko UMKM
          </h1>
          <p className="text-muted-foreground font-medium mt-1">
            Lengkapi data toko kamu agar pembeli lebih percaya.
          </p>
        </div>

        <button
          onClick={onSaveProfile}
          className="flex items-center justify-center gap-2 px-8 py-4 bg-brand-500 text-ink-fixed rounded-2xl font-bold text-sm hover:bg-brand-600 transition-all shadow-sm cursor-pointer pop-btn"
        >
          <Save size={18} /> Simpan Profil
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-3xl p-8 md:p-10 border-[1.5px] border-ink/15 shadow-sm space-y-8">
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <Store className="text-brand-600" size={24} />{" "}
              <span className="text-foreground">
                Informasi Toko
              </span>
            </h3>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold ml-1">
                  Nama Toko / UMKM
                </label>
                <input
                  type="text"
                  value={formData.namaToko}
                  onChange={(e) =>
                    handleInputChange("namaToko", e.target.value)
                  }
                  name="namaToko"
                  placeholder="Keripik Tempe Barokah"
                  className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold ml-1">
                  Deskripsi Singkat Toko
                </label>
                <textarea
                  value={formData.deskripsi as string}
                  onChange={(e) =>
                    handleInputChange("deskripsi", e.target.value)
                  }
                  name="deskripsi"
                  rows={4}
                  placeholder="Ceritakan sejarah singkat atau keunggulan produk kamu..."
                  className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20 resize-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl p-8 md:p-10 border-[1.5px] border-ink/15 shadow-sm space-y-8">
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <MapPin className="text-brand-600" size={24} />{" "}
              <span className="text-foreground">
                Kontak & Lokasi
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold ml-1">
                  No. WhatsApp
                </label>
                <div className="relative">
                  <Phone
                    className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground"
                    size={18}
                  />
                  <input
                    value={formData.noWhatsapp as string}
                    onChange={(e) =>
                      handleInputChange("noWhatsapp", e.target.value)
                    }
                    name="whatsapp"
                    type="text"
                    placeholder="0812..."
                    className="w-full pl-16 pr-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold ml-1">
                  Alamat Lengkap
                </label>
                <input
                  value={formData.alamat as string}
                  onChange={(e) => handleInputChange("alamat", e.target.value)}
                  type="text"
                  placeholder="Jl. Raya Utama No. 123..."
                  className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl p-8 md:p-10 border-[1.5px] border-ink/15 shadow-sm space-y-6">
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <Truck className="text-brand-600" size={24} />{" "}
              <span className="text-foreground">Cara Terima Barang</span>
            </h3>
            <p className="text-sm font-medium text-muted-foreground">
              Pilih cara yang kamu layani. Pembeli memilih salah satunya saat
              memesan, jadi tidak ada yang mengira barangnya diantar kalau kamu
              tidak mengantar.
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              {FULFILLMENT_METHODS.map((method) => {
                const checked = normalizeFulfillment(formData.fulfillment).includes(method);

                return (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] p-4 transition-colors focus-within:ring-2 focus-within:ring-brand-500/40 ${
                      checked ? "border-ink bg-brand-100" : "border-ink/25 bg-crust"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleFulfillment(method)}
                      className="mt-1 size-4 accent-brand-600"
                    />
                    <span className="space-y-0.5">
                      <span className="block font-bold">{FULFILLMENT_LABEL[method]}</span>
                      <span className="block text-xs font-medium text-muted-foreground">
                        {FULFILLMENT_HINT[method]}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {normalizeFulfillment(formData.fulfillment).includes("DELIVERY") && (
              <div className="space-y-2">
                <label htmlFor="deliveryNote" className="text-xs font-bold ml-1">
                  Catatan pengantaran (boleh dikosongkan)
                </label>
                <input
                  id="deliveryNote"
                  type="text"
                  maxLength={100}
                  value={formData.deliveryNote ?? ""}
                  onChange={(e) => handleInputChange("deliveryNote", e.target.value)}
                  placeholder="Contoh: dalam desa gratis, luar desa ongkir Rp5.000"
                  className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="rounded-3xl p-8 border-[1.5px] border-ink/15 shadow-sm flex flex-col items-center text-center">
            {formData.logo ? (
              <div className="relative w-40 h-40 rounded-3xl overflow-hidden group border-[1.5px] border-ink shadow-pop-sm">
                <Image
                  src={formData.logo}
                  alt="Preview Produk"
                  fill
                  sizes="160px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={handleDeleteLogo}
                    className="bg-red-500 text-white flex p-2 text-center justify-center rounded-xl font-bold text-sm hover:bg-red-600 transition-all"
                  >
                    <Trash2 size={16} className="inline-block" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative group">
                <div className="w-40 h-40 rounded-3xl bg-brand-100 flex items-center justify-center border-[1.5px] border-ink shadow-pop-sm overflow-hidden transition-transform duration-500 group-hover:scale-105">
                  <Store size={48} className="text-brand-600" />
                </div>
                <button className="absolute -bottom-2 -right-2 p-4 pop-btn bg-brand-500 text-ink-fixed rounded-full">
                  <Camera size={20} />
                </button>

                <input
                  className="absolute inset-0 opacity-0 w-full"
                  type="file"
                  name="logo"
                  onChange={handleUploadLogo}
                />
              </div>
            )}
            <h4 className="mt-8 font-bold text-xl">Logo UMKM</h4>
            <p className="text-sm text-muted-foreground font-medium mt-1 px-4">
              Disarankan ukuran 1:1 (Persegi) dengan kualitas tinggi.
            </p>
          </div>

          {verified ? (
            <div className="bg-emerald-600 rounded-3xl p-8 text-white relative overflow-hidden pop-card">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16" />
              <CheckCircle className="mb-4 opacity-50" size={32} />
              <h4 className="text-xl font-bold leading-tight">
                Status Toko Terverifikasi
              </h4>
              <p className="text-emerald-100 text-xs font-medium mt-2 leading-relaxed">
                Toko kamu sudah melewati proses kurasi oleh admin. Produk kamu
                akan diprioritaskan di halaman depan.
              </p>
            </div>
          ) : (
            <div className="bg-red-600 rounded-3xl p-8 text-white relative overflow-hidden pop-card">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16" />
              <X className="mb-4 opacity-50" size={32} />
              <h4 className="text-xl font-bold leading-tight">
                Status Toko Belum Terverifikasi
              </h4>
              <p className="text-emerald-100 text-xs font-medium mt-2 leading-relaxed">
                Silahkan tunggu proses verifikasi dari admin. Hubungi admin jika
                verifikasi memakan waktu lama.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
