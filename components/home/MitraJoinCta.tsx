"use client";

import { useSellerAction } from "@/components/home/useSellerAction";
import type { NavbarUser } from "@/types/navbar";

export const MitraJoinCta = ({ user }: { user: NavbarUser | null }) => {
  const seller = useSellerAction(user);

  return (
    <section className="mt-14 rounded-3xl border-[1.5px] border-ink bg-ink-fixed p-7 text-cream sm:p-10">
      <h2 className="text-2xl font-extrabold sm:text-3xl">
        Punya usaha di rumah?
      </h2>
      <p className="mt-2 max-w-lg text-cream/75">
        Buka toko di sini. Admin memeriksa tokomu, lalu produkmu tampil di
        etalase.
      </p>
      <button
        type="button"
        onClick={seller.onClick}
        disabled={seller.busy}
        className="pop-btn mt-6 rounded-full border-cream bg-brand-500 px-6 py-3 font-bold text-ink-fixed disabled:opacity-60"
        style={{ boxShadow: "3px 3px 0 0 #fff8eb" }}
      >
        {seller.label}
      </button>
    </section>
  );
};
