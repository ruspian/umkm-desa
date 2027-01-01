"use client";

import { VerifyProduct } from "@/lib/action";
import { ProductAdminType } from "@/types/product";
import { CheckCircle, XCircle, Eye, ShoppingBag, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

const KurasiProductClient = ({
  pendingProducts,
}: {
  pendingProducts: ProductAdminType[];
}) => {
  const handleVerify = async (id: string, data: string) => {
    if (!id || !data) {
      return;
    }

    toast.promise(VerifyProduct(id, data), {
      loading: "Memproses perubahan status...",
      success: (res) => res.message,
      error: (err) => err.message,
    });
  };

  return (
    <div className="p-4 md:p-10 max-w-400 mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 data-reveal className="font-display text-4xl font-bold tracking-tight text-foreground">
            Kurasi Produk
          </h1>
          <p className="text-muted-foreground font-medium mt-1">
            Review dan setujui produk UMKM agar tampil di halaman utama.
          </p>
        </div>

        <div data-reveal className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl pop-card">
          <Clock className="text-brand-500" size={20} />
          <span className="font-bold text-foreground">
            {pendingProducts.length} Menunggu Antrean
          </span>
        </div>
      </div>

      {pendingProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-ink/15">
          <ShoppingBag size={64} className="text-gray-200 mb-4" />
          <p className="text-muted-foreground font-bold">
            Semua produk sudah dikurasi. Belum ada produk baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {pendingProducts.map((product) => (
            <div
              key={product.id}
              data-reveal className="group bg-white rounded-3xl overflow-hidden transition-all duration-500 flex flex-col pop-card"
            >
              <div className="relative h-64 w-full bg-gray-100 overflow-hidden">
                <Image
                  src={product.images[0]}
                  alt={product.name as string}
                  fill
                  sizes="(min-width:1024px) 25vw, (min-width:768px) 50vw, 100vw"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-4 py-1.5 bg-white/90 backdrop-blur-md rounded-xl text-xs font-bold shadow-sm">
                    {product.category}
                  </span>
                </div>
              </div>

              <div className="p-8 flex-1 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-foreground leading-tight">
                      {product.name}
                    </h3>
                    <p className="text-brand-600 font-bold text-lg mt-1">
                      Rp {product.price.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <Link
                    href={`/admin/kurasi-products/${product.slug}`}
                    className="p-3 bg-crust rounded-2xl text-muted-foreground hover:text-brand-600 transition-colors"
                  >
                    <Eye size={20} />
                  </Link>
                </div>

                <div className="flex items-center gap-3 py-4 border-y border-ink/10">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold">
                    {product.toko?.user?.name?.charAt(0)}
                  </div>
                  <div className="text-xs">
                    <p className="text-muted-foreground font-medium tracking-tight">
                      Penjual:
                    </p>
                    <p className="text-foreground font-bold">
                      {product.toko?.user?.name as string}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="p-6 pt-0 grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleVerify(product.id, "Rejected")}
                  className="flex items-center justify-center gap-2 py-4 bg-crust text-red-500 rounded-2xl font-bold text-sm hover:bg-red-50 transition-all"
                >
                  <XCircle size={18} /> Tolak
                </button>
                <button
                  onClick={() => handleVerify(product.id, "Approved")}
                  className="flex items-center justify-center gap-2 py-4 font-bold text-sm pop-btn bg-brand-500 text-ink-fixed rounded-full"
                >
                  <CheckCircle size={18} /> Setujui
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default KurasiProductClient;
