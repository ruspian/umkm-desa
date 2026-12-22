"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ProductPagination({
  totalPages,
  currentPage,
}: {
  totalPages: number;
  currentPage: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const handleChangePage = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 py-10">
      <button
        aria-label="Halaman sebelumnya"
        onClick={() => handleChangePage(currentPage - 1)}
        disabled={currentPage === 1}
        className="pop-btn rounded-xl bg-card p-2.5 disabled:opacity-30 disabled:shadow-none"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="flex items-center gap-1">
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => handleChangePage(i + 1)}
            className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
              currentPage === i + 1
                ? "border-[1.5px] border-ink bg-brand-500 text-ink-fixed"
                : "hover:bg-brand-200/60 dark:hover:bg-brand-500/20"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <button
        aria-label="Halaman berikutnya"
        onClick={() => handleChangePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="pop-btn rounded-xl bg-card p-2.5 disabled:opacity-30 disabled:shadow-none"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
