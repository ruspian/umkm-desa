"use client";

import { KurasiTokoProps } from "@/types/toko";
import { Store, Eye } from "lucide-react";
import Link from "next/link";
import { useSite } from "@/providers/siteProvider";

const KurasiTokoClient = ({ daftarToko }: KurasiTokoProps) => {
  const { siteName } = useSite();
  return (
    <div className="p-8 space-y-10">
      <header>
        <h1 data-reveal className="font-display text-4xl font-bold tracking-tight">
          Kurasi Toko UMKM
        </h1>
        <p className="text-muted-foreground font-medium">
          Tinjau dan verifikasi toko baru agar bisa mulai berjualan di {siteName}.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div data-reveal className="bg-white p-6 rounded-3xl pop-card">
          <p className="text-xs font-bold text-muted-foreground">
            Total Toko
          </p>
          <p className="text-3xl font-bold">{daftarToko.length}</p>
        </div>
        <div className="bg-brand-50 p-6 rounded-3xl border border-brand-100 text-brand-600">
          <p className="text-xs font-bold opacity-70">
            Menunggu Verifikasi
          </p>
          <p className="text-3xl font-bold">
            {daftarToko.filter((t) => !t.isVerified).length}
          </p>
        </div>
      </div>

      <div data-reveal className="bg-white rounded-3xl overflow-hidden pop-card">
        <table className="stack-table w-full text-left border-collapse">
          <thead>
            <tr className="bg-crust">
              <th className="p-6 text-xs font-bold text-muted-foreground">
                Toko & Pemilik
              </th>
              <th className="p-6 text-xs font-bold text-muted-foreground text-center">
                Status
              </th>
              <th className="p-6 text-xs font-bold text-muted-foreground text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {daftarToko
              .filter((t) => !t.isVerified)
              .map((toko) => (
                <tr
                  key={toko.id}
                  data-reveal className="hover:bg-crust/50 transition-colors"
                >
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand-100 rounded-2xl flex items-center justify-center text-brand-600">
                        <Store size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-foreground">
                          {toko.namaToko}
                        </p>
                        <p className="text-xs text-muted-foreground font-medium">
                          {toko.user?.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Status" className="p-6 text-center">
                    {toko.isVerified === false && (
                      <span className="px-4 py-1.5 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">
                        Menunggu
                      </span>
                    )}
                  </td>
                  <td className="p-6">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/kurasi-toko/${toko.slug as string}`}
                        className="p-3 bg-gray-100 rounded-xl hover:bg-brand-600 hover:text-white transition-all"
                      >
                        <Eye size={18} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}

            {daftarToko.filter((t) => !t.isVerified).length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="p-10 text-center text-muted-foreground font-medium"
                >
                  Yess! Semua toko sudah terverifikasi. Tidak ada antrean baru.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default KurasiTokoClient;
