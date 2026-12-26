// Host gambar yang boleh dipakai. Harus sama dengan images.remotePatterns
// di next.config.ts.
export const ALLOWED_IMAGE_HOSTS = [
  "res.cloudinary.com",
  "ui-avatars.com",
  "images.unsplash.com",
] as const;

const CLOUDINARY_HOST = "res.cloudinary.com";

// Cloudinary melayani semua akun di host yang sama, jadi host saja tidak cukup:
// gambar harus berasal dari akun dan folder aplikasi ini (hasil unggahan lewat
// aplikasi). Tanpa nama akun (mis. saat dev), cukup host-nya.
export const isAllowedImageUrl = (
  value: string,
  cloudName: string | undefined = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim(),
): boolean => {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") return false;
    if (!(ALLOWED_IMAGE_HOSTS as readonly string[]).includes(url.hostname)) {
      return false;
    }

    if (url.hostname === CLOUDINARY_HOST && cloudName) {
      return url.pathname.startsWith(`/${cloudName}/image/upload/`) &&
        /\/(v\d+\/)?umkm\//.test(url.pathname);
    }

    return true;
  } catch {
    return false;
  }
};
