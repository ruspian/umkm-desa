import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Users, Package, ArrowUpRight, Store } from "lucide-react";
import AnimatedNumber from "@/components/motion/AnimatedNumber";
import Link from "next/link";
import Image from "next/image";
import { safeUserSelect } from "@/lib/prisma-select";

export default async function AdminDashboard() {
  const session = await auth();

  if (session?.user.role !== "ADMIN") {
    redirect("/");
  }

  const [toko, totalUser, totalProduk, totalToko] = await prisma.$transaction([
    prisma.toko.findMany({
      where: { isVerified: false },
      include: { user: { select: safeUserSelect } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.count(),
    prisma.product.count({
      where: { status: "Approved" },
    }),
    prisma.toko.count({
      where: { isVerified: true },
    }),
  ]);

  const stats = [
    {
      label: "Pengguna",
      value: totalUser,
      icon: <Users size={22} />,
      tone: "bg-blue-100 text-blue-700",
      detail: "terdaftar",
      href: "/admin/users",
    },
    {
      label: "Produk",
      value: totalProduk,
      icon: <Package size={22} />,
      tone: "bg-brand-100 text-brand-700",
      detail: "tampil di katalog",
      href: "/admin/products",
    },
    {
      label: "Toko",
      value: totalToko,
      icon: <Store size={22} />,
      tone: "bg-emerald-100 text-emerald-700",
      detail: "terverifikasi",
      href: "/admin/toko",
    },
  ];

  return (
    <div className="mx-auto max-w-400 space-y-8">
      <div data-reveal>
        <h1 className="font-display text-4xl font-extrabold text-foreground">
          Ringkasan
        </h1>
        <p className="mt-1 font-medium text-muted-foreground">
          Halo, {session.user.name.split(" ")[0]}. Ini kondisi platform hari
          ini.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            data-reveal
            className="pop-card group rounded-3xl bg-card p-6 transition-transform duration-200 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex size-12 items-center justify-center rounded-2xl ${stat.tone}`}
              >
                {stat.icon}
              </div>
              <ArrowUpRight
                size={20}
                className="text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
            <p className="mt-6 font-semibold text-muted-foreground">
              {stat.label}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <AnimatedNumber
                value={stat.value}
                className="font-display text-5xl font-extrabold text-foreground"
              />
              <span className="text-sm font-medium text-muted-foreground">
                {stat.detail}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <section data-reveal className="pop-card rounded-3xl bg-card p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold">
              Menunggu verifikasi
            </h2>
            <p className="text-sm font-medium text-muted-foreground">
              Toko baru yang belum tampil ke pembeli.
            </p>
          </div>
          <Link
            href="/admin/kurasi-toko"
            className="text-sm font-bold text-brand-700 hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        {toko.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink/30 py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Store size={26} />
            </div>
            <p className="font-bold">Semua toko sudah diperiksa</p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Toko baru yang mendaftar akan muncul di sini.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-ink/10">
            {toko.map((item) => (
              <li
                key={item.id}
                data-reveal
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-4">
                  {item.logo ? (
                    <Image
                      src={item.logo}
                      alt={item.namaToko}
                      width={48}
                      height={48}
                      className="size-12 rounded-xl border-[1.5px] border-ink object-cover"
                    />
                  ) : (
                    <div className="flex size-12 items-center justify-center rounded-xl bg-brand-100 font-display text-lg font-extrabold text-brand-700">
                      {item.namaToko.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-foreground">{item.namaToko}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.user.email}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/admin/kurasi-toko/${item.slug}`}
                  className="pop-btn rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-ink-fixed"
                >
                  Tinjau
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
