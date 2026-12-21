import { v2 as cloudinary } from "cloudinary";

// Hanya dipakai dari sisi server (server action). Jangan import dari komponen client.
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const UPLOAD_FOLDER_ROOT = "umkm";
export const ALLOWED_UPLOAD_FORMATS = "jpg,jpeg,png,webp";

const FOLDER_PATTERN = /^umkm(\/[a-z0-9_-]{1,40}){0,2}$/;

// folder dari client tidak dipercaya mentah-mentah
export const sanitizeFolder = (folder?: string) =>
  folder && FOLDER_PATTERN.test(folder) ? folder : UPLOAD_FOLDER_ROOT;

// https://res.cloudinary.com/<cloud>/image/upload/v123/umkm/abc.jpg -> umkm/abc
export const extractPublicId = (url: string): string | null => {
  try {
    const { hostname, pathname } = new URL(url);
    if (hostname !== "res.cloudinary.com") return null;

    const segments = pathname.split("/").filter(Boolean);
    const uploadIndex = segments.indexOf("upload");
    if (uploadIndex === -1) return null;

    let rest = segments.slice(uploadIndex + 1);
    if (rest[0] && /^v\d+$/.test(rest[0])) rest = rest.slice(1);
    if (rest.length === 0) return null;

    const withExt = rest.join("/");
    const dot = withExt.lastIndexOf(".");
    const publicId = decodeURIComponent(dot > 0 ? withExt.slice(0, dot) : withExt);

    return publicId.startsWith(`${UPLOAD_FOLDER_ROOT}/`) ? publicId : null;
  } catch {
    return null;
  }
};

export const signUploadParams = (folder: string) => {
  const timestamp = Math.round(Date.now() / 1000);

  const paramsToSign = {
    timestamp,
    folder,
    allowed_formats: ALLOWED_UPLOAD_FORMATS,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET as string,
  );

  return {
    timestamp,
    signature,
    folder,
    allowedFormats: ALLOWED_UPLOAD_FORMATS,
    apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  };
};

// Hapus berdasarkan public id. "not found" dianggap sukses.
export const destroyByPublicId = async (publicId: string) => {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });

  return result.result === "ok" || result.result === "not found";
};

// Hapus berdasarkan URL tanpa melempar error (dipakai untuk bersih-bersih).
export const destroyByUrlQuietly = async (url?: string | null) => {
  if (!url) return false;

  const publicId = extractPublicId(url);
  if (!publicId) return false;

  try {
    return await destroyByPublicId(publicId);
  } catch (error) {
    console.error("Gagal menghapus gambar lama:", error);
    return false;
  }
};
