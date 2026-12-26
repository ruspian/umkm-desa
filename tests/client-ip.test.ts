import { describe, expect, it } from "vitest";
import { pickClientIp } from "@/lib/client-ip";

const headersOf = (values: Record<string, string>) => (name: string) =>
  values[name] ?? null;

describe("pickClientIp", () => {
  it("tanpa header tepercaya: entri pertama X-Forwarded-For (Vercel)", () => {
    const read = headersOf({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" });

    expect(pickClientIp(read)).toBe("1.2.3.4");
  });

  it("dengan header tepercaya: abaikan X-Forwarded-For palsu", () => {
    const read = headersOf({
      "x-forwarded-for": "6.6.6.6, 203.0.113.9",
      "cf-connecting-ip": "203.0.113.9",
    });

    expect(pickClientIp(read, "cf-connecting-ip")).toBe("203.0.113.9");
  });

  it("nama header tidak peka huruf besar-kecil dan spasi", () => {
    const read = headersOf({ "cf-connecting-ip": "203.0.113.9" });

    expect(pickClientIp(read, " CF-Connecting-IP ")).toBe("203.0.113.9");
  });

  it("header tepercaya tidak ada: unknown, bukan header yang bisa dipalsukan", () => {
    const read = headersOf({ "x-forwarded-for": "6.6.6.6" });

    expect(pickClientIp(read, "cf-connecting-ip")).toBe("unknown");
  });

  it("tidak ada header sama sekali: unknown", () => {
    expect(pickClientIp(headersOf({}))).toBe("unknown");
  });
});
