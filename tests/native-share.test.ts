import { afterEach, describe, expect, it, vi } from "vitest";
import {
  blobToBase64,
  getNativeShare,
  isShareCancelled,
  shareImageNative,
} from "@/lib/native-share";

const stubCapacitor = (capacitor: unknown) => {
  vi.stubGlobal("window", { Capacitor: capacitor });
};

const nativeStub = () => {
  const writeFile = vi.fn(async () => ({ uri: "file:///cache/kartu.png" }));
  const share = vi.fn(async () => ({}));

  stubCapacitor({
    isNativePlatform: () => true,
    Plugins: { Filesystem: { writeFile }, Share: { share } },
  });

  return { writeFile, share };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getNativeShare", () => {
  it("null di browser biasa (tanpa Capacitor)", () => {
    stubCapacitor(undefined);

    expect(getNativeShare()).toBeNull();
  });

  it("null kalau bukan platform native", () => {
    stubCapacitor({ isNativePlatform: () => false, Plugins: {} });

    expect(getNativeShare()).toBeNull();
  });

  it("null kalau APK lama belum punya plugin", () => {
    stubCapacitor({ isNativePlatform: () => true, Plugins: {} });

    expect(getNativeShare()).toBeNull();
  });

  it("tersedia kalau kedua plugin ada", () => {
    nativeStub();

    expect(getNativeShare()).not.toBeNull();
  });
});

describe("blobToBase64", () => {
  it("mengubah isi berkas ke base64", async () => {
    const blob = new Blob(["halo"], { type: "text/plain" });

    expect(await blobToBase64(blob)).toBe("aGFsbw==");
  });

  it("berkas besar tidak melewati batas argumen", async () => {
    const big = new Blob([new Uint8Array(300_000).fill(65)]);

    const encoded = await blobToBase64(big);

    expect(atob(encoded)).toHaveLength(300_000);
  });
});

describe("shareImageNative", () => {
  it("unavailable di luar aplikasi", async () => {
    stubCapacitor(undefined);

    expect(await shareImageNative(new Blob(["x"]), "a.png")).toBe(
      "unavailable",
    );
  });

  it("menulis ke cache lalu membagikan uri-nya", async () => {
    const { writeFile, share } = nativeStub();

    const result = await shareImageNative(
      new Blob(["halo"]),
      "kartu.png",
      "Pesan lewat AsliSini",
    );

    expect(result).toBe("shared");
    expect(writeFile).toHaveBeenCalledWith({
      path: "kartu.png",
      data: "aGFsbw==",
      directory: "CACHE",
    });
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({
        text: "Pesan lewat AsliSini",
        files: ["file:///cache/kartu.png"],
      }),
    );
  });
});

describe("isShareCancelled", () => {
  it("mengenali pembatalan dari lembar bagikan", () => {
    expect(isShareCancelled(new Error("Share canceled"))).toBe(true);
    expect(isShareCancelled(new Error("Share cancelled"))).toBe(true);
  });

  it("kesalahan lain bukan pembatalan", () => {
    expect(isShareCancelled(new Error("disk penuh"))).toBe(false);
    expect(isShareCancelled("Share canceled")).toBe(false);
  });
});
