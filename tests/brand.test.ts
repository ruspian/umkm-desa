import { describe, expect, it } from "vitest";
import { splitBrand } from "@/lib/brand";

describe("splitBrand", () => {
  it("membagi dua kata terakhir sebagai aksen", () => {
    expect(splitBrand("Pasar Desa")).toEqual(["Pasar ", "Desa"]);
    expect(splitBrand("Pasar Desa Sukamaju")).toEqual(["Pasar Desa ", "Sukamaju"]);
  });

  it("satu kata dibelah di tengah", () => {
    expect(splitBrand("AsliSini")).toEqual(["Asli", "Sini"]);
    expect(splitBrand("Toko")).toEqual(["To", "ko"]);
  });
});
