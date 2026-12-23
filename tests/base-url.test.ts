import { afterEach, describe, expect, it, vi } from "vitest";
import { getBaseUrl } from "@/lib/base-url";

describe("getBaseUrl", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("memakai AUTH_URL tanpa garis miring di akhir", () => {
    vi.stubEnv("AUTH_URL", "https://tokoku.id/");
    expect(getBaseUrl()).toBe("https://tokoku.id");
  });

  it("jatuh ke domain Vercel kalau AUTH_URL kosong atau rusak", () => {
    vi.stubEnv("AUTH_URL", "bukan url");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "umkm.vercel.app");
    expect(getBaseUrl()).toBe("https://umkm.vercel.app");
  });

  it("jatuh ke localhost kalau tidak ada apa-apa", () => {
    vi.stubEnv("AUTH_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(getBaseUrl()).toBe("http://localhost:3000");
  });
});
