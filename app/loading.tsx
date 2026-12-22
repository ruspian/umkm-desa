import { BrandMark } from "@/components/brand/BrandMark";
import { UniversalSkeleton } from "@/components/UniversalSkeleton";

export default function Loading() {
  return (
    <main className="min-h-screen w-full bg-background px-4 py-10 md:px-8 lg:px-12">
      <div className="mx-auto mb-10 flex max-w-7xl items-center gap-3">
        <BrandMark size={44} className="animate-bob" />
        <p className="font-display text-lg font-bold">Sebentar, lagi disiapkan...</p>
      </div>
      <UniversalSkeleton count={8} />
    </main>
  );
}
