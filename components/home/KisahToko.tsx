import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type KisahTokoData = {
  namaToko: string;
  slug: string;
  deskripsi: string;
  logo: string;
  alamat: string | null;
};

// Satu penjual sungguhan dari etalase: logo, dan deskripsi yang ditulisnya
// sendiri. Tidak ada kutipan karangan di sini.
export const KisahToko = ({ toko }: { toko: KisahTokoData }) => {
  const cerita =
    toko.deskripsi.length > 260
      ? `${toko.deskripsi.slice(0, 257).trimEnd()}...`
      : toko.deskripsi;

  return (
    <section id="kisah" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16">
      <div className="pop-card grid overflow-hidden rounded-3xl bg-crust dark:bg-card md:grid-cols-[5fr_6fr]">
        <div className="relative aspect-[4/3] border-b-[1.5px] border-ink bg-brand-200 md:aspect-auto md:min-h-80 md:border-r-[1.5px] md:border-b-0">
          <Image
            src={toko.logo}
            alt={`Logo ${toko.namaToko}`}
            fill
            sizes="(min-width:768px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center gap-5 p-6 sm:p-10">
          <h2 className="text-3xl font-extrabold text-balance sm:text-4xl">
            Kenalan dulu dengan {toko.namaToko}
          </h2>
          <blockquote className="border-l-4 border-brand-500 pl-4 text-lg leading-relaxed text-foreground/90">
            {cerita}
          </blockquote>
          {toko.alamat && (
            <p className="text-sm text-muted-foreground">{toko.alamat}</p>
          )}
          <Link
            href={`/${toko.slug}`}
            className="pop-btn inline-flex w-fit items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            Kunjungi toko
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
