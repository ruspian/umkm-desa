import { describe, expect, it } from "vitest";
import { baseTokoSlug, RESERVED_SLUGS, uniqueTokoSlug } from "@/lib/toko-slug";

describe("baseTokoSlug", () => {
  it("membuat slug bersih dari nama toko", () => {
    expect(baseTokoSlug("Keripik Pisang Bu Siti")).toBe("keripik-pisang-bu-siti");
    expect(baseTokoSlug("  Toko  Maju!! ")).toBe("toko-maju");
  });

  it("nama kosong atau simbol saja jadi 'toko'", () => {
    expect(baseTokoSlug("!!!")).toBe("toko-umkm");
  });

  it("tidak pernah sama dengan nama halaman aplikasi", () => {
    for (const reserved of RESERVED_SLUGS) {
      expect(RESERVED_SLUGS.has(baseTokoSlug(reserved))).toBe(false);
    }
    expect(baseTokoSlug("Admin")).toBe("admin-umkm");
    expect(baseTokoSlug("Login")).toBe("login-umkm");
  });

  it("membatasi panjang", () => {
    expect(baseTokoSlug("a".repeat(200)).length).toBeLessThanOrEqual(50);
  });
});

describe("uniqueTokoSlug", () => {
  it("memakai slug dasar jika belum dipakai", async () => {
    expect(await uniqueTokoSlug("Toko Maju", async () => false)).toBe("toko-maju");
  });

  it("menambah angka jika sudah dipakai", async () => {
    const taken = new Set(["toko-maju", "toko-maju-2"]);
    expect(await uniqueTokoSlug("Toko Maju", async (s) => taken.has(s))).toBe(
      "toko-maju-3",
    );
  });
});
