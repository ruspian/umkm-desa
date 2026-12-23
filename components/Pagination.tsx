import { PaginationProps } from "@/types/pagination";

const pageButton =
  "pop-btn rounded-full bg-card px-4 py-2 text-sm font-bold text-foreground disabled:pointer-events-none disabled:opacity-40";

const Pagination = ({
  currentPage,
  totalPages,
  handlePageChange,
}: PaginationProps) => {
  const page = Number(currentPage);
  const last = Math.max(1, Number(totalPages));

  if (last <= 1) return null;

  return (
    <nav
      aria-label="Halaman"
      className="flex items-center justify-between gap-3 px-4 py-4 md:justify-end md:px-6"
    >
      <button
        type="button"
        className={pageButton}
        disabled={page <= 1}
        onClick={() => handlePageChange(page - 1)}
      >
        Sebelumnya
      </button>
      <span className="text-sm font-semibold text-muted-foreground">
        Halaman {page} dari {last}
      </span>
      <button
        type="button"
        className={pageButton}
        disabled={page >= last}
        onClick={() => handlePageChange(page + 1)}
      >
        Selanjutnya
      </button>
    </nav>
  );
};

export default Pagination;
