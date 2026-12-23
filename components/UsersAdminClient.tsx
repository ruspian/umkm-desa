"use client";

import { formatDateDisplay } from "@/lib/formatDate";
import { Search, ShieldCheck, Store, User } from "lucide-react";
import Pagination from "./Pagination";
import { UserProps } from "@/types/user";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import RoleDropdown from "./RoleDropdown";
import ModaltambahUser from "./ModalTambahUser";
import ModalDelete from "./ModalDelete";
import { DeleteUser } from "@/lib/action";
import { ResetPasswordButton } from "@/components/ResetPasswordButton";
import { useSite } from "@/providers/siteProvider";
import { toast } from "sonner";

const UsersAdminClient = ({
  users,
  totalCount,
  currentPage,
  totalPages,
}: UserProps) => {
  const { siteName } = useSite();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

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

  const handleFilterChange = (role: string) => {
    const params = new URLSearchParams(searchParams);

    if (role !== "semua") {
      params.set("role", role);
    } else {
      params.delete("role");
    }

    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleDelete = async (id: string) => {
    if (!id) return;

    toast.promise(
      async () => {
        const res = await DeleteUser(id);

        if (!res.success) {
          throw new Error(res.message || "Gagal menghapus pengguna.");
        }

        return res;
      },
      {
        loading: "Menghapus pengguna...",
        success: (data) => data.message || "Pengguna berhasil dihapus.",
        error: (err) => err.message || "Gagal menghapus pengguna.",
      },
    );
  };

  return (
    <div className="p-4 md:p-10 max-w-400 mx-auto space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 data-reveal className="font-display text-4xl font-bold tracking-tight text-foreground">
            Daftar Pengguna
          </h1>
          <p className="text-muted-foreground font-medium mt-1">
            Daftar semua pengguna yang terdaftar di ekosistem {siteName}.
          </p>
        </div>

        <ModaltambahUser />
      </div>

      {/* Toolbar: Search & Filter */}
      <div data-reveal className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-3xl pop-card">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-brand-600 transition-colors w-5 h-5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau email..."
            className="w-full pl-12 pr-4 py-3 bg-crust border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-brand-500/20 outline-none transition-all"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select
            value={searchParams?.get("role") || "semua"}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="flex-1 md:w-40 px-4 py-3 bg-crust border-none rounded-2xl text-sm font-bold outline-none cursor-pointer"
          >
            <option value="semua">Semua Role</option>
            <option value="ADMIN">Admin</option>
            <option value="PENJUAL">Penjual</option>
            <option value="USER">User</option>
          </select>
        </div>
      </div>

      {/* Modern Table Container */}
      <div data-reveal className="bg-white rounded-3xl overflow-hidden pop-card">
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left">
            <thead>
              <tr className="border-b border-ink/10">
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Pengguna
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Akses Role
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground">
                  Tanggal Gabung
                </th>
                <th className="px-8 py-6 text-sm font-bold text-muted-foreground text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {users.length > 0 ? (
                users.map((user) => (
                  <tr
                    key={user.id}
                    data-reveal className="group hover:bg-crust/50 transition-all"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-brand-100 to-brand-50 flex items-center justify-center text-brand-600 font-bold text-lg">
                          {user.name?.charAt(0).toUpperCase() || <User />}
                        </div>
                        <div>
                          <p className="font-bold text-foreground leading-none mb-1">
                            {user.name}
                          </p>
                          <p className="text-sm text-muted-foreground font-medium">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Akses Role" className="px-8 py-6">
                      {user.role === "ADMIN" && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-purple-50 text-purple-600 text-xs font-bold border border-purple-100">
                          <ShieldCheck size={14} /> Admin
                        </span>
                      )}
                      {user.role === "PENJUAL" && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-xs font-bold border border-emerald-100">
                          <Store size={14} /> Penjual
                        </span>
                      )}
                      {user.role === "USER" && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                          <User size={14} /> Pembeli
                        </span>
                      )}
                    </td>
                    <td data-label="Tanggal Gabung" className="px-8 py-6">
                      <p className="text-sm font-bold text-muted-foreground">
                        {formatDateDisplay(
                          user.createdAt?.toLocaleString() || "",
                        )}
                      </p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-end justify-end gap-2">
                        <RoleDropdown userId={user.id as string} />

                        <ResetPasswordButton
                          userId={user.id as string}
                          name={(user.name as string) || "pengguna"}
                        />

                        <ModalDelete
                          title="Hapus pengguna?"
                          name={user.name as string}
                          onConfirm={() => handleDelete(user.id as string)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  {/* colSpan={7} agar sel ini menempati seluruh lebar tabel */}
                  <td colSpan={7} className="p-10 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 bg-crust rounded-3xl flex items-center justify-center text-muted-foreground">
                        {/* Kamu bisa tambah ikon search atau box kosong di sini */}
                        <Search size={32} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xl font-bold text-foreground">
                          Pengguna tidak ditemukan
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
            data="Pengguna"
          />
        </div>
      </div>
    </div>
  );
};

export default UsersAdminClient;
