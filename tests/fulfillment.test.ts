import { describe, expect, it } from "vitest";
import {
  chooseFulfillment,
  normalizeFulfillment,
  parseFulfillment,
  pickFulfillment,
} from "@/lib/fulfillment";

describe("normalizeFulfillment", () => {
  it("mengurutkan tetap dan membuang duplikat", () => {
    expect(normalizeFulfillment(["DELIVERY", "PICKUP", "DELIVERY"])).toEqual([
      "PICKUP",
      "DELIVERY",
    ]);
  });

  it("membuang nilai asing", () => {
    expect(normalizeFulfillment(["DELIVERY", "KURIR"])).toEqual(["DELIVERY"]);
  });

  it.each([[[]], [null], [undefined], ["PICKUP"], [["KURIR"]]])(
    "nilai kosong atau tidak valid (%j) jatuh ke ambil di warung",
    (value) => {
      expect(normalizeFulfillment(value)).toEqual(["PICKUP"]);
    },
  );
});

describe("parseFulfillment", () => {
  it("hanya menerima nilai yang dikenal", () => {
    expect(parseFulfillment("PICKUP")).toBe("PICKUP");
    expect(parseFulfillment("DELIVERY")).toBe("DELIVERY");
    expect(parseFulfillment("KURIR")).toBeNull();
    expect(parseFulfillment(null)).toBeNull();
  });
});

describe("chooseFulfillment", () => {
  it("memakai pilihan pembeli kalau toko melayaninya", () => {
    expect(chooseFulfillment(["PICKUP", "DELIVERY"], "DELIVERY")).toEqual({
      ok: true,
      method: "DELIVERY",
    });
  });

  it("menolak pengantaran di toko yang hanya melayani ambil di warung", () => {
    const result = chooseFulfillment(["PICKUP"], "DELIVERY");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("tidak melayani pengantaran");
  });

  it("menolak ambil di warung di toko yang hanya mengantar", () => {
    const result = chooseFulfillment(["DELIVERY"], "PICKUP");

    expect(result.ok).toBe(false);
  });

  it("tanpa pilihan: otomatis kalau toko hanya melayani satu cara", () => {
    expect(chooseFulfillment(["PICKUP"])).toEqual({ ok: true, method: "PICKUP" });
    expect(chooseFulfillment(["DELIVERY"], null)).toEqual({
      ok: true,
      method: "DELIVERY",
    });
  });

  it("tanpa pilihan: pembeli harus memilih kalau toko melayani dua cara", () => {
    const result = chooseFulfillment(["PICKUP", "DELIVERY"]);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("Pilih cara terima");
  });

  it("data toko kosong dianggap hanya ambil di warung", () => {
    expect(chooseFulfillment([], "DELIVERY").ok).toBe(false);
    expect(chooseFulfillment(null)).toEqual({ ok: true, method: "PICKUP" });
  });
});

describe("pickFulfillment", () => {
  it("toko satu cara: selalu cara itu, pilihan pembeli diabaikan", () => {
    expect(pickFulfillment(["DELIVERY"], null)).toBe("DELIVERY");
    expect(pickFulfillment(["DELIVERY"], "PICKUP")).toBe("DELIVERY");
  });

  it("toko dua cara: null sampai pembeli memilih", () => {
    expect(pickFulfillment(["PICKUP", "DELIVERY"], null)).toBeNull();
    expect(pickFulfillment(["PICKUP", "DELIVERY"], "PICKUP")).toBe("PICKUP");
  });
});
