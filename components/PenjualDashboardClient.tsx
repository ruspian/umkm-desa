import { PenjualDashboardProps } from "@/types/penjual.dashboard";
import { ArrowUpRight, Lightbulb, PackageCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import AnimatedNumber from "@/components/motion/AnimatedNumber";

const PenjualDashboardClient = ({
  stats,
  lowStockList,
  tip,
  lastUpdate,
}: PenjualDashboardProps) => {
  return (
    <div className="space-y-8">
      <div
        data-reveal
        className="flex flex-col justify-between gap-3 md:flex-row md:items-end"
      >
        <div>
          <h1 className="font-display text-4xl font-extrabold">
            Statistik dagangan
          </h1>
          <p className="mt-1 font-medium text-muted-foreground">
            Pantau produk tokomu dari sini.
          </p>
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          Diperbarui {lastUpdate}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            data-reveal
            className="pop-card rounded-3xl bg-card p-6"
          >
            <div
              className={`flex size-12 items-center justify-center rounded-2xl ${stat.color}`}
            >
              {stat.icon}
            </div>
            <p className="mt-6 font-semibold text-muted-foreground">
              {stat.label}
            </p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
              <AnimatedNumber
                value={Number(stat.value)}
                className="font-display text-5xl font-extrabold"
              />
              <span className="rounded-full bg-crust px-3 py-1 text-xs font-bold text-foreground/70">
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section
          data-reveal
          className="pop-card rounded-3xl bg-card p-6 md:p-8 lg:col-span-2"
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold">
                Stok hampir habis
              </h2>
              <p className="text-sm font-medium text-muted-foreground">
                Produk dengan stok di bawah 5.
              </p>
            </div>
            <Link
              href="/toko/produk-saya"
              className="text-sm font-bold text-brand-700 hover:underline"
            >
              Semua produk
            </Link>
          </div>

          {lowStockList.length > 0 ? (
            <ul className="divide-y divide-ink/10">
              {lowStockList.map((product) => (
                <li
                  key={product.id}
                  data-reveal
                  className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border-[1.5px] border-ink">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <span className="line-clamp-1 flex-1 font-bold">
                    {product.name}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      product.stock <= 2
                        ? "bg-cabai-100 text-cabai-600"
                        : "bg-brand-100 text-brand-700"
                    }`}
                  >
                    Sisa {product.stock}
                  </span>
                  <Link
                    href={`/toko/produk-saya/edit/${product.slug}`}
                    aria-label={`Ubah ${product.name}`}
                    className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-card transition-colors hover:bg-brand-100"
                  >
                    <ArrowUpRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink/30 py-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <PackageCheck size={26} />
              </div>
              <p className="font-bold">Stok semua produk aman</p>
            </div>
          )}
        </section>

        <aside
          data-reveal
          className="pop-card rounded-3xl bg-brand-100 p-6 md:p-8"
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-500 text-ink-fixed">
            <Lightbulb size={22} />
          </div>
          <h2 className="mt-5 font-display text-2xl font-extrabold">
            Tips jualan
          </h2>
          <p className="mt-3 leading-relaxed text-foreground/80">{tip}</p>
        </aside>
      </div>
    </div>
  );
};

export default PenjualDashboardClient;
