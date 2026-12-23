import { describe, expect, it } from "vitest";
import { countUniqueBuyers } from "@/lib/mitra-score";

const owners = new Map([
  ["t1", { userId: "owner1", noWhatsapp: "6281111111111" }],
  ["t2", { userId: "owner2", noWhatsapp: "6282222222222" }],
]);

const order = (
  id: string,
  tokoId: string,
  buyerId: string | null,
  buyerWhatsapp: string | null,
) => ({ id, tokoId, buyerId, buyerWhatsapp });

describe("countUniqueBuyers", () => {
  it("menghitung pembeli yang sama sekali saja, walau memesan berulang", () => {
    const result = countUniqueBuyers(
      [
        order("o1", "t1", null, "6283333333333"),
        order("o2", "t1", null, "0833-3333-3333"),
        order("o3", "t1", null, "6284444444444"),
      ],
      owners,
    );
    expect(result.get("t1")).toBe(2);
  });

  it("mengabaikan pesanan dari pemilik toko sendiri", () => {
    const result = countUniqueBuyers(
      [
        order("o1", "t1", "owner1", null),
        order("o2", "t1", null, "081111111111"),
        order("o3", "t1", null, "6285555555555"),
      ],
      owners,
    );
    expect(result.get("t1")).toBe(1);
  });

  it("memakai akun bila nomor kosong, dan tiap toko dihitung terpisah", () => {
    const result = countUniqueBuyers(
      [
        order("o1", "t1", "u9", null),
        order("o2", "t1", "u9", null),
        order("o3", "t2", "u9", null),
      ],
      owners,
    );
    expect(result.get("t1")).toBe(1);
    expect(result.get("t2")).toBe(1);
  });
});
