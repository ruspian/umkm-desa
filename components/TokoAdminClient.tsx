"use client";

import { Eye, KeyRound, Search } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Pagination from "./Pagination";
import { TokoAdminProps } from "@/types/toko";
import ModalDelete from "./ModalDelete";
import { toast } from "sonner";
import { DeleteToko } from "@/lib/action";
import Link from "next/link";
import { useSite } from "@/providers/siteProvider";
import TokoPlanControls from "@/components/TokoPlanControls";
import { useResetPasswordLink } from "@/components/useResetPasswordLink";

const TokoAdminClient = ({
  toko,
  totalCount,
  currentPage,
  totalPages,
  defaultProductLimit = null,
}: TokoAdminProps) => {
  const { siteName } = useSite();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const handleResetPassword = useResetPasswordLink();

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

    toast.promise(DeleteToko(id), {
      loading: "Menghapus toko...",
      success: (data) => data.message || "Toko berhasil dihapus.",
      error: (err) => err.message || "Gagal menghapus toko.",
    });
  };

  return (
    <div className="p-4 md:p-10 max-w-400 mx-auto space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">
            Daftar <span className="text-brand-600">Toko</span>
          </h1>
          <p className="text-gray-500 font-medium mt-1">
            Daftar toko yang telah terkonfirmasi di ekosistem {siteName}.
          </p>
        </div>
      </div>

      {/*  Search  */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-600 transition-colors w-5 h-5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama toko..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 outline-none transition-all"
          />
        </div>
      </div>

      {/*  Table Container */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-5 text-sm font-bold uppercase tracking-widest text-gray-400">
                  Nama
                </th>
                <th className="px-6 py-5 text-sm font-bold uppercase tracking-widest text-gray-400">
                  Alamat
                </th>
                <th className="px-6 py-5 text-sm font-bold uppercase tracking-widest text-gray-400">
                  Whatsapp
                </th>
                <th className="px-6 py-5 text-sm font-bold uppercase tracking-widest text-gray-400">
                  Masa aktif &amp; kuota
                </th>

                <th className="px-6 py-5 text-sm font-bold uppercase tracking-widest text-gray-400 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {toko.length > 0 ? (
                toko.map((item) => (
                  <tr
                    key={item.id}
                    className="group hover:bg-gray-50/50 transition-all"
                  >
                    <td className="px-6 py-5 align-top">
                      <div className="flex items-center gap-4">
                        {item.logo ? (
                          <Image
                            src={item.logo}
                            alt={item.namaToko as string}
                            width={48}
                            height={48}
                            className="w-12 h-12 rounded-2xl object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-brand-100 to-brand-50 flex items-center justify-center text-brand-600 font-bold text-lg shadow-inner">
                            {item.namaToko?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-gray-900 leading-none mb-1">
                            {item.namaToko}
                          </p>
                          <p className="text-sm text-gray-400 font-medium">
                            {item.user?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 align-top">
                      <p className="text-sm font-bold text-gray-500">
                        {item.alamat}
                      </p>
                    </td>
                    <td className="px-6 py-5 align-top">
                      <p className="text-sm font-bold text-gray-500">
                        {item.noWhatsapp}
                      </p>
                    </td>
                    <td className="px-6 py-5 align-top">
                      <TokoPlanControls
                        tokoId={item.id as string}
                        activeUntil={item.activeUntil ?? null}
                        productLimit={item.productLimit ?? null}
                        productCount={item._count?.products ?? 0}
                        defaultLimit={defaultProductLimit}
                      />
                    </td>
                    <td className="px-6 py-5 align-top text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <Link
                          href={`/admin/kurasi-toko/${item.slug as string}`}
                          title="Lihat toko"
                          aria-label={`Lihat toko ${item.namaToko}`}
                          className="p-3 bg-gray-100 rounded-xl hover:bg-brand-600 hover:text-white transition-all"
                        >
                          <Eye size={18} />
                        </Link>
                        <button
                          type="button"
                          title="Reset password pemilik"
                          aria-label={`Reset password pemilik ${item.namaToko}`}
                          onClick={() =>
                            handleResetPassword(
                              item.userId as string,
                              item.user?.name || item.namaToko,
                              item.noWhatsapp,
                            )
                          }
                          className="p-3 bg-gray-100 rounded-xl hover:bg-brand-600 hover:text-white transition-all"
                        >
                          <KeyRound size={18} />
                        </button>
                        <ModalDelete
                          onConfirm={() => handleDelete(item.id as string)}
                          name={item.namaToko}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  {/* colSpan={5} agar sel ini menempati seluruh lebar tabel */}
                  <td colSpan={5} className="p-10 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-400">
                        {/* Kamu bisa tambah ikon search atau box kosong di sini */}
                        <Search size={32} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xl font-bold text-gray-900">
                          Toko tidak ditemukan
                        </p>
                        <p className="text-sm text-gray-500 font-medium">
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
            data="Toko"
          />
        </div>
      </div>
    </div>
  );
};

export default TokoAdminClient;
