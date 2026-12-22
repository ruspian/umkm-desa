import { Skeleton } from "./ui/skeleton";

// Kerangka halaman saat memuat: bentuknya meniru kartu produk asli
// (garis arang + bayangan datar), jadi tidak ada lompatan tampilan saat data tiba.
export const UniversalSkeleton = ({ count = 8 }: { count?: number }) => {
  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-10"
      role="status"
      aria-label="Memuat"
    >
      <div className="space-y-3">
        <Skeleton className="h-10 w-64 rounded-xl md:w-80" />
        <Skeleton className="h-4 w-40 md:w-56" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="pop-card overflow-hidden rounded-2xl bg-card"
          >
            <Skeleton className="aspect-[4/5] w-full rounded-none border-b-[1.5px] border-ink" />
            <div className="space-y-2.5 p-3">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
