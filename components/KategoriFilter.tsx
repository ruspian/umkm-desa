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
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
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
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
              isActive
                ? "border-brand-700 bg-brand-700 text-white"
                : "border-border bg-card text-foreground hover:border-brand-300 hover:bg-brand-50 dark:hover:bg-brand-950"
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
