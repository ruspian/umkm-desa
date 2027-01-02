import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Package, ArrowLeft, Store, Layers } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { safeUserSelect } from "@/lib/prisma-select";

export default async function DetailKurasiProdukPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug: slug },
    include: {
      variants: { orderBy: { createdAt: "asc" } },
      toko: {
        include: { user: { select: safeUserSelect } },
      },
    },
  });

  if (!product) notFound();

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/kurasi-produk"
            className="flex items-center gap-2 text-brand-600 text-sm font-bold group"
          >
            <ArrowLeft
              size={16}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Kembali ke Daftar Kurasi
          </Link>
          <h1 data-reveal className="font-display text-3xl font-bold tracking-tight">Tinjau Produk</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div data-reveal className="bg-white rounded-3xl p-4 overflow-hidden group pop-card">
            <div className="aspect-square rounded-3xl overflow-hidden bg-crust relative">
              {product.images[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={500}
                  height={500}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <Package size={64} />
                </div>
              )}

              <div className="absolute top-6 left-6">
                <span
                  className={`px-4 py-2 rounded-2xl text-xs font-bold ${ product.status ==="Approved"
                      ? "bg-green-500 text-white"
                      : product.status === "Rejected"
                        ? "bg-red-500 text-white"
                        : "bg-amber-500 text-white"
                  }`}
                >
                  {product.status}
                </span>
              </div>
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 px-1">
              {product.images.map((url) => (
                <div
                  key={url}
                  className="aspect-square overflow-hidden rounded-xl bg-crust"
                >
                  <Image
                    src={url}
                    alt={product.name}
                    width={120}
                    height={120}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div data-reveal className="bg-white rounded-3xl p-8 space-y-6 pop-card">
            <div>
              <p className="text-brand-600 font-bold text-xs mb-1">
                {product.category}
              </p>
              <h2 className="font-display text-3xl font-bold text-foreground leading-tight">
                {product.name}
              </h2>
            </div>

            <div className="flex items-center gap-6 py-4 border-y border-ink/10">
              <div className="space-y-1">
                <p className="text-xs font-bold text-muted-foreground">
                  {product.hasVariants ? "Harga Mulai Dari" : "Harga Jual"}
                </p>
                <p className="text-2xl font-bold text-green-600">
                  Rp {product.price.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="w-px h-10 bg-gray-100" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-muted-foreground">
                  Stok Tersedia
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {product.stock}{" "}
                  <span className="text-sm font-medium text-muted-foreground">
                    Unit
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-bold text-foreground flex items-center gap-2">
                <Layers size={18} className="text-brand-600" /> Deskripsi
                Produk
              </p>
              <p className="text-muted-foreground leading-relaxed font-medium">
                {product.description || "Tidak ada deskripsi produk."}
              </p>
            </div>

            {product.hasVariants && product.variants.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Layers size={18} className="text-brand-600" /> Varian (
                  {product.variantOption1Name}
                  {product.variantOption2Name ? ` & ${product.variantOption2Name}` : ""}
                  )
                </p>
                <div className="overflow-hidden rounded-2xl border border-ink/10">
                  <table className="w-full text-sm">
                    <thead className="bg-crust">
                      <tr>
                        <th className="px-4 py-2 text-left font-bold">
                          {product.variantOption1Name}
                        </th>
                        {product.variantOption2Name && (
                          <th className="px-4 py-2 text-left font-bold">
                            {product.variantOption2Name}
                          </th>
                        )}
                        <th className="px-4 py-2 text-right font-bold">Harga</th>
                        <th className="px-4 py-2 text-right font-bold">Stok</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.variants.map((v) => (
                        <tr key={v.id} className="border-t border-ink/10">
                          <td className="px-4 py-2 font-medium">{v.option1}</td>
                          {product.variantOption2Name && (
                            <td className="px-4 py-2 font-medium">{v.option2}</td>
                          )}
                          <td className="px-4 py-2 text-right font-medium">
                            Rp {v.price.toLocaleString("id-ID")}
                          </td>
                          <td className="px-4 py-2 text-right font-medium">{v.stock}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="bg-brand-50 rounded-3xl p-6 border border-brand-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-brand-600">
                <Store size={24} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-400 leading-none mb-1">
                  Produk Dari Toko
                </p>
                <p className="font-bold text-foreground leading-none">
                  {product.toko.namaToko}
                </p>
              </div>
            </div>
            <Link
              href={`/admin/kurasi-toko/${product.toko.id}`}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Cek Profil Toko
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
