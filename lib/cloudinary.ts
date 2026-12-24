import { CloudinaryUpload, CloudinaryDelete } from "@/types/cloudinary";
import { DeleteImage, uploadImage } from "./action";
import { compressImage } from "./image-compress";

// Batas setelah dikompres. Foto mentah dari kamera boleh jauh lebih besar.
const LIMIT_MB = 1;
const RAW_LIMIT_MB = 25;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const uploadToCloudinarySigned = async ({
  file: original,
  folder = "umkm",
}: CloudinaryUpload) => {
  // Validasi di sisi client hanya untuk kenyamanan. Pembatasan sebenarnya
  // ada di tanda tangan upload (format) dan di Cloudinary.
  if (!ALLOWED_TYPES.includes(original.type)) {
    throw new Error("Format foto harus JPG, PNG, atau WEBP.");
  }

  if (original.size > RAW_LIMIT_MB * 1024 * 1024) {
    throw new Error(`Foto terlalu besar! Maksimal ${RAW_LIMIT_MB}MB.`);
  }

  // Perkecil dulu di HP supaya unggahan cepat di internet yang lambat
  const file = await compressImage(original);

  if (file.size > LIMIT_MB * 1024 * 1024) {
    throw new Error(
      `Foto masih terlalu besar setelah dikecilkan (maksimal ${LIMIT_MB}MB). Coba foto lain.`,
    );
  }

  // Minta tanda tangan ke server (hanya folder yang dikirim, bukan filenya)
  const signRes = await uploadImage({ folder });

  if (!signRes.success || !signRes.data) {
    throw new Error(signRes.message || "Gagal mendapatkan izin upload.");
  }

  const sign = signRes.data;

  // Upload ke Cloudinary dengan tanda tangan. Semua parameter yang
  // ditandatangani harus dikirim persis sama.
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sign.apiKey as string);
  formData.append("timestamp", sign.timestamp.toString());
  formData.append("signature", sign.signature);
  formData.append("folder", sign.folder);
  formData.append("allowed_formats", sign.allowedFormats);

  const uploadUrl = `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`;

  const uploadRes = await fetch(uploadUrl, {
    method: "POST",
    body: formData,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.json().catch(() => null);
    throw new Error(err?.error?.message || "Gagal upload ke cloud.");
  }

  const result = await uploadRes.json();

  // KEMBALIKAN URL FILE
  return result.secure_url as string;
};

export const deleteFromCloudinary = async ({
  url,
  publicId,
  resourceType = "image",
}: CloudinaryDelete) => {
  if (!url && !publicId) return false;

  try {
    // server yang menentukan public id dan memeriksa kepemilikan
    const res = await DeleteImage({ url, publicId, resourceType });

    if (!res.success) throw new Error(res.message);

    return true;
  } catch (error) {
    console.error("Gagal hapus file:", error);
    return false; // Kembalikan false jika gagal agar ui tidak error
  }
};
