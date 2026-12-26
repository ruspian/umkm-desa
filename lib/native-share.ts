// Berbagi berkas dari dalam aplikasi Android (pembungkus Capacitor).
// Unduhan lewat <a download> dan Web Share tidak bekerja di WebView, jadi
// gambar ditulis ke cache lalu dibagikan lewat lembar bagikan Android.
// Plugin Filesystem dan Share ada di APK; situs hanya memanggilnya kalau ada,
// jadi di browser biasa semuanya tetap memakai jalur web.

type WritePayload = { path: string; data: string; directory: "CACHE" };
type FilesystemPlugin = {
  writeFile: (options: WritePayload) => Promise<{ uri: string }>;
};

type SharePayload = {
  title?: string;
  text?: string;
  files?: string[];
  dialogTitle?: string;
};
type SharePlugin = { share: (options: SharePayload) => Promise<unknown> };

type CapacitorGlobal = {
  isNativePlatform?: () => boolean;
  Plugins?: Record<string, unknown>;
};

const hasMethod = (plugin: unknown, method: string) =>
  typeof plugin === "object" &&
  plugin !== null &&
  typeof (plugin as Record<string, unknown>)[method] === "function";

export const getNativeShare = () => {
  if (typeof window === "undefined") return null;

  const capacitor = (window as Window & { Capacitor?: CapacitorGlobal })
    .Capacitor;
  if (!capacitor?.isNativePlatform?.()) return null;

  const filesystem = capacitor.Plugins?.Filesystem;
  const share = capacitor.Plugins?.Share;

  if (!hasMethod(filesystem, "writeFile") || !hasMethod(share, "share")) {
    return null;
  }

  return {
    filesystem: filesystem as FilesystemPlugin,
    share: share as SharePlugin,
  };
};

const BASE64_CHUNK = 0x8000;

// Plugin Filesystem menerima isi berkas sebagai teks base64
export const blobToBase64 = async (blob: Blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";

  for (let index = 0; index < bytes.length; index += BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(index, index + BASE64_CHUNK));
  }

  return btoa(binary);
};

// Menutup lembar bagikan tanpa memilih apa pun bukan kesalahan
export const isShareCancelled = (error: unknown) =>
  error instanceof Error && /cancel/i.test(error.message);

export type NativeShareResult = "shared" | "unavailable";

export const shareImageNative = async (
  blob: Blob,
  fileName: string,
  text?: string,
): Promise<NativeShareResult> => {
  const native = getNativeShare();
  if (!native) return "unavailable";

  const { uri } = await native.filesystem.writeFile({
    path: fileName,
    data: await blobToBase64(blob),
    directory: "CACHE",
  });

  await native.share.share({
    text,
    files: [uri],
    dialogTitle: "Bagikan atau simpan gambar",
  });

  return "shared";
};
