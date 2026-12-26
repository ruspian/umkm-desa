import { describe, expect, it } from "vitest";
import { isAllowedImageUrl } from "@/lib/image-hosts";

const CLOUD = "demo";
const mine = "https://res.cloudinary.com/demo/image/upload/v17/umkm/abc.jpg";

describe("isAllowedImageUrl", () => {
  it("gambar unggahan aplikasi ini lolos", () => {
    expect(isAllowedImageUrl(mine, CLOUD)).toBe(true);
    expect(
      isAllowedImageUrl(
        "https://res.cloudinary.com/demo/image/upload/v1/umkm/toko/logo.png",
        CLOUD,
      ),
    ).toBe(true);
  });

  it("akun Cloudinary orang lain ditolak", () => {
    expect(
      isAllowedImageUrl(
        "https://res.cloudinary.com/penyerang/image/upload/v1/umkm/x.jpg",
        CLOUD,
      ),
    ).toBe(false);
  });

  it("akun sendiri tapi di luar folder aplikasi ditolak", () => {
    expect(
      isAllowedImageUrl(
        "https://res.cloudinary.com/demo/image/upload/v1/lain/x.jpg",
        CLOUD,
      ),
    ).toBe(false);
  });

  it("tanpa nama akun (dev) cukup host-nya", () => {
    expect(
      isAllowedImageUrl(
        "https://res.cloudinary.com/siapa-saja/image/upload/a.jpg",
        undefined,
      ),
    ).toBe(true);
  });

  it("host lain yang diizinkan tetap lolos", () => {
    expect(isAllowedImageUrl("https://ui-avatars.com/api/?name=A", CLOUD)).toBe(true);
  });

  it("host asing, http, dan teks bukan URL ditolak", () => {
    expect(isAllowedImageUrl("https://example.com/a.jpg", CLOUD)).toBe(false);
    expect(isAllowedImageUrl(mine.replace("https", "http"), CLOUD)).toBe(false);
    expect(isAllowedImageUrl("bukan url", CLOUD)).toBe(false);
  });
});
