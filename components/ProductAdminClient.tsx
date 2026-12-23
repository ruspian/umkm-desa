"use client";

import { Search } from "lucide-react";
import { formatCurrency } from "@/lib/formatRupiah";
import { formatDateDisplay } from "@/lib/formatDate";
import Image from "next/image";
import { ProductAdminProps } from "@/types/product";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Pagination from "./Pagination";
import ModalDelete from "./ModalDelete";
import { toast } from "sonner";
import { DeleteProduct } from "@/lib/action";
import { useSite } from "@/providers/siteProvider";

const ProductAdminClient = ({
  products,
  totalCount,
  currentPage,
  totalPages,
}: ProductAdminProps) => {
  const { siteName } = useSite();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const currentSearch = searchParams.get("search") || "";

    if (debouncedSearch !== currentSearch) {
      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      } else {
        params.delete("search");
      }

      params.set("page", "1");
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [debouncedSearch, pathname, router, searchParams]);

  const handleChangePage = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleDelete = async (id: string) => {
    if (!id) return;

    toast.promise(
      async () => {
        const res = await DeleteProduct(id);

        if (!res.success) {
          throw new Error(res.message || "Gagal menghapus produk.");
        }

        return res;
      },
      {
        loading: "Menghapus produk...",
        success: (data) => data.message || "Produk berhasil dihapus.",
        error: (err) => err.message || "Gagal menghapus produk.",
      },
    );
  };
  return (
    <div className="p-4 md:p-10 max-w-400 mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 data-reveal className="font-display text-4xl font-bold tracking-tight text-foreground">
            Daftar Produk
          </h1>
          <p className="text-muted-foreground font-medium mt-1">
            Daftar produk yang telah terkonfirmasi di ekosistem {siteName}.
          </p>
        </div>
      </div>

      <div data-reveal className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-3xl pop-card">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-brand-600 transition-colors w-5 h-5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full pl-12 pr-4 py-3 bg-crust border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 outline-none transition-all"
          />
        </div>
      </div>

      <div data-reveal className="bg-white rounded-3xl overflow-hidden pop-card">
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left">
            <thead>
              <tr className="border-b border-ink/10">
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Produk
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Toko
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Harga
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Stok
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Diskon
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Tanggal Dibuat
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {products.length > 0 ? (
                products.map((product) => (
                  <tr
                    key={product.id}
                    data-reveal className="group hover:bg-crust/50 transition-all"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        {product.images ? (
                          <Image
                            src={product.images}
                            alt={product.name as string}
                            width={48}
                            height={48}
                            className="w-12 h-12 rounded-2xl object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-brand-100 to-brand-50 flex items-center justify-center text-brand-600 font-bold text-lg">
                            {product.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-foreground leading-none mb-1">
                            {product.name}
                          </p>
                          <p className="text-sm text-muted-foreground font-medium">
                            {product.toko?.user?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Toko" className="px-8 py-6">
                      <p className="text-sm font-bold text-muted-foreground">
                        {product.toko?.namaToko}
                      </p>
                    </td>
                    <td data-label="Harga" className="px-8 py-6">
                      <p className="text-sm font-bold text-muted-foreground">
                        {formatCurrency(product.price)}
                      </p>
                    </td>
                    <td data-label="Stok" className="px-8 py-6">
                      <p className="text-sm font-bold text-muted-foreground">
                        {product.stock}
                      </p>
                    </td>
                    <td data-label="Diskon" className="px-8 py-6">
                      <p className="text-sm font-bold text-muted-foreground">
                        {product.discount}%
                      </p>
                    </td>
                    <td data-label="Tanggal Dibuat" className="px-8 py-6">
                      <p className="text-sm font-bold text-muted-foreground">
                        {formatDateDisplay(product.createdAt.toLocaleString())}
                      </p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <ModalDelete
                          title="Hapus produk?"
                        onConfirm={() => handleDelete(product.id)}
                        name={product.name}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-10 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 bg-crust rounded-3xl flex items-center justify-center text-muted-foreground">
                        <Search size={32} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xl font-bold text-foreground">
                          Produk tidak ditemukan
                        </p>
                        <p className="text-sm text-muted-foreground font-medium">
                          Coba gunakan kata kunci lain atau periksa filter kamu.
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            totalPages={totalPages}
            handlePageChange={handleChangePage}
            data="Produk"
          />
        </div>
      </div>
    </div>
  );
};

export default ProductAdminClient;
