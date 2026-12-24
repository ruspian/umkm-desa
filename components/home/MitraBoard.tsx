import Image from "next/image";
import Link from "next/link";
import { Store } from "lucide-react";
import { MitraJoinCta } from "@/components/home/MitraJoinCta";
import type { NavbarUser } from "@/types/navbar";

export type Mitra = {
  id: string;
  namaToko: string;
  slug: string;
  logo: string | null;
  alamat: string | null;
  selesai: number;
  produk: number;
};

const Avatar = ({ m, size }: { m: Mitra; size: number }) =>
  m.logo ? (
    <Image
      src={m.logo}
      alt={`Logo ${m.namaToko}`}
      width={size}
      height={size}
      className="shrink-0 rounded-full border-[1.5px] border-ink object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-brand-200"
      style={{ width: size, height: size }}
    >
      <Store size={size * 0.45} />
    </span>
  );

const Stat = ({ m }: { m: Mitra }) => (
  <p className="text-sm text-muted-foreground">
    <span className="font-bold text-foreground">{m.selesai}</span> pembeli
    puas · <span className="font-bold text-foreground">{m.produk}</span>{" "}
    produk
  </p>
);

export const MitraBoard = ({
  ranked,
  user,
}: {
  ranked: Mitra[];
  user: NavbarUser | null;
}) => {
  const [first, second, third, ...rest] = ranked;
  const podium = [first, second, third].filter(Boolean) as Mitra[];
  const anySales = ranked.some((m) => m.selesai > 0);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Mitra UMKM</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Penjual yang sudah bergabung. Peringkat dihitung dari jumlah pembeli
          berbeda yang sudah mengonfirmasi pesanannya diterima. Pesanan ulang dari
          pembeli yang sama dan pesanan dari toko sendiri tidak dihitung.
        </p>
        {!anySales && ranked.length > 0 && (
          <p className="mt-3 rounded-xl border-[1.5px] border-ink bg-brand-100 px-4 py-3 text-sm">
            Belum ada pesanan yang dikonfirmasi pembeli, jadi urutannya
            sementara mengikuti jumlah produk. Peringkat akan bergerak setelah
            konfirmasi pertama.
          </p>
        )}
      </div>

      {ranked.length === 0 ? (
        <div className="pop-card rounded-3xl bg-card px-6 py-16 text-center">
          <p className="text-lg font-bold">Belum ada mitra yang tampil</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Jadilah yang pertama membuka toko di sini.
          </p>
        </div>
      ) : (
        <>
          {/* Podium: juara satu paling besar, tidak simetris */}
          <ol className="grid gap-4 md:grid-cols-[1.25fr_1fr] md:grid-rows-2 md:gap-5">
            {podium.map((m, i) => (
              <li
                key={m.id}
                data-reveal="pop"
                className={i === 0 ? "md:row-span-2" : undefined}
              >
                <Link
                  href={`/${m.slug}`}
                  className={`pop-card flex h-full gap-4 rounded-3xl p-5 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
                    i === 0
                      ? "flex-col justify-between bg-brand-500 text-ink-fixed md:p-8"
                      : "items-center bg-card"
                  }`}
                >
                  <div
                    className={
                      i === 0 ? "flex items-start justify-between" : "contents"
                    }
                  >
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink font-display font-extrabold ${
                        i === 0
                          ? "size-14 bg-card text-2xl text-foreground"
                          : "size-10 bg-brand-200 text-lg"
                      }`}
                      aria-label={`Peringkat ${i + 1}`}
                    >
                      {i + 1}
                    </span>
                    {i === 0 && <Avatar m={m} size={88} />}
                  </div>
                  {i !== 0 && <Avatar m={m} size={56} />}
                  <div className="min-w-0">
                    <h2
                      className={`font-display font-extrabold ${i === 0 ? "text-3xl md:text-4xl" : "truncate text-xl"}`}
                    >
                      {m.namaToko}
                    </h2>
                    {m.alamat && (
                      <p
                        className={`truncate text-sm ${i === 0 ? "text-ink-fixed/75" : "text-muted-foreground"}`}
                      >
                        {m.alamat}
                      </p>
                    )}
                    <div className={i === 0 ? "mt-3 text-ink-fixed [&_*]:text-ink-fixed" : "mt-1"}>
                      <Stat m={m} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ol>

          {rest.length > 0 && (
            <ol start={4} className="mt-6 divide-y divide-border overflow-hidden rounded-3xl border-[1.5px] border-ink bg-card">
              {rest.map((m, i) => (
                <li key={m.id} data-reveal>
                  <Link
                    href={`/${m.slug}`}
                    className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink sm:px-6"
                  >
                    <span className="w-8 shrink-0 text-center font-display text-lg font-extrabold text-muted-foreground">
                      {i + 4}
                    </span>
                    <Avatar m={m} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{m.namaToko}</p>
                      <Stat m={m} />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <MitraJoinCta user={user} />
    </main>
  );
};
