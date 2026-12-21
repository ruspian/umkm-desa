// Host gambar yang boleh dipakai. Harus sama dengan images.remotePatterns
// di next.config.ts.
export const ALLOWED_IMAGE_HOSTS = [
  "res.cloudinary.com",
  "ui-avatars.com",
  "images.unsplash.com",
] as const;

export const isAllowedImageUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (ALLOWED_IMAGE_HOSTS as readonly string[]).includes(url.hostname)
    );
  } catch {
    return false;
  }
};
