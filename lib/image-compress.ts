// Kompres foto di browser sebelum diunggah. Foto dari kamera HP biasanya 3-8 MB;
// dengan internet desa yang lambat itu lama dan sering gagal. Hasil akhirnya
// sekitar 300 KB dan tetap tajam untuk tampilan di layar HP.

export const COMPRESS_TARGET_BYTES = 300 * 1024;
export const COMPRESS_MAX_SIDE = 1600;

// Ukuran baru yang muat dalam kotak maxSide x maxSide, proporsi tetap.
// Gambar yang sudah lebih kecil tidak dibesarkan.
export const fitWithin = (width: number, height: number, maxSide: number) => {
  const longest = Math.max(width, height);

  if (longest <= maxSide) return { width, height };

  const scale = maxSide / longest;

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

// Urutan percobaan dari kualitas terbaik ke terendah. Tiap langkah menurunkan
// kualitas dulu, baru memperkecil ukuran piksel kalau masih terlalu besar.
export const COMPRESS_STEPS = [
  { quality: 0.82, scale: 1 },
  { quality: 0.72, scale: 1 },
  { quality: 0.68, scale: 0.8 },
  { quality: 0.6, scale: 0.65 },
  { quality: 0.55, scale: 0.5 },
] as const;

const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

const renameWithExtension = (name: string, mime: string) => {
  const ext = mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : "jpg";
  const base = name.replace(/\.[^.]+$/, "") || "foto";
  return `${base}.${ext}`;
};

// Kembalikan file hasil kompres. Kalau apa pun gagal (browser lama, file
// rusak), kembalikan file asli supaya pengunggahan tetap bisa dicoba.
export const compressImage = async (
  file: File,
  options: { maxSide?: number; targetBytes?: number } = {},
): Promise<File> => {
  const maxSide = options.maxSide ?? COMPRESS_MAX_SIDE;
  const targetBytes = options.targetBytes ?? COMPRESS_TARGET_BYTES;

  if (typeof document === "undefined" || typeof createImageBitmap !== "function") {
    return file;
  }

  // foto kecil dan sudah ramping tidak perlu diapa-apakan
  if (file.size <= targetBytes) return file;

  try {
    // "from-image" meluruskan foto HP yang disimpan miring lewat data EXIF
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

    // PNG biasanya logo atau gambar bertransparansi: simpan sebagai WebP
    // (transparansi tetap) kalau browser bisa, selain itu JPEG berlatar putih.
    const keepAlpha = file.type === "image/png";

    let best: Blob | null = null;

    for (const step of COMPRESS_STEPS) {
      const size = fitWithin(
        Math.round(bitmap.width * step.scale),
        Math.round(bitmap.height * step.scale),
        maxSide,
      );

      const canvas = document.createElement("canvas");
      canvas.width = size.width;
      canvas.height = size.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) break;

      if (!keepAlpha) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size.width, size.height);
      }
      ctx.drawImage(bitmap, 0, 0, size.width, size.height);

      let blob = await canvasToBlob(
        canvas,
        keepAlpha ? "image/webp" : "image/jpeg",
        step.quality,
      );

      // Safari lama tidak bisa menulis WebP dan diam-diam memberi PNG
      if (keepAlpha && blob && blob.type !== "image/webp") {
        ctx.clearRect(0, 0, size.width, size.height);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size.width, size.height);
        ctx.drawImage(bitmap, 0, 0, size.width, size.height);
        blob = await canvasToBlob(canvas, "image/jpeg", step.quality);
      }

      if (!blob) continue;

      if (!best || blob.size < best.size) best = blob;
      if (blob.size <= targetBytes) break;
    }

    bitmap.close();

    if (!best || best.size >= file.size) return file;

    return new File([best], renameWithExtension(file.name, best.type), {
      type: best.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
};
