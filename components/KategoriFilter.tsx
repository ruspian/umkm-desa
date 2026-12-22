"use client";

import { KategoriIcon, KategoriType } from "@/types/category";
import { useRouter, useSearchParams } from "next/navigation";

const KategoriFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory =
    (searchParams.get("kategori") as KategoriType) || "Semua";

  const handleFilter = (name: KategoriType) => {
    if (name === "Semua") {
      router.push("/#produk");
    } else {
      router.push(`/?kategori=${name}#produk`);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Kategori produk"
      className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pt-1 pb-3"
    >
      {KategoriIcon.map((category) => {
        const Icon = category.icon;
        const isActive = activeCategory === category.name;

        return (
          <button
            key={category.name}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => handleFilter(category.name)}
            className={`pop-btn flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
              isActive
                ? "bg-brand-500 text-ink-fixed"
                : "bg-card text-foreground"
            }`}
>
            <Icon size={16} strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
            {category.name}
          </button>
        );
      })}
    </div>
  );
};

export default KategoriFilter;
