import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Store, MapPin, Phone, Mail, User, Calendar } from "lucide-react";
import Link from "next/link";
import VerifyButton from "@/components/VerifyButton";
import Image from "next/image";
import { safeUserSelect } from "@/lib/prisma-select";
import { getWebConfig } from "@/lib/config";
import TokoPlanControls from "@/components/TokoPlanControls";
import { ResetPasswordButton } from "@/components/ResetPasswordButton";

export default async function DetailKurasiPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const toko = await prisma.toko.findUnique({
    where: { slug: slug },
    include: {
      user: { select: safeUserSelect },
      _count: { select: { products: true } },
    },
  });

  if (!toko) notFound();

  const { defaultProductLimit } = await getWebConfig();

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/kurasi-toko"
            className="text-brand-600 text-sm font-bold hover:underline"
          >
            ← Kembali ke Antrean
          </Link>
          <h1 className="text-3xl font-bold mt-2">Detail Tinjauan Toko</h1>
        </div>
        <div className="flex gap-3">
          <VerifyButton tokoId={toko.id} isVerified={toko.isVerified} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-32 h-32 bg-gray-100 rounded-3xl overflow-hidden shrink-0 border-4 border-white shadow-md">
                {toko.logo ? (
                  <Image
                    src={toko.logo}
                    alt="Logo"
                    width={128}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Store size={48} />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {toko.namaToko}
                </h2>
                <p className="text-gray-500 leading-relaxed font-medium">
                  {toko.deskripsi}
                </p>
                <div className="pt-4 flex flex-wrap gap-2">
                  <span
                    className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${toko.isVerified ?"bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}
                  >
                    {toko.isVerified ? "Terverifikasi" : "Menunggu Persetujuan"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl h-fit">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Alamat Toko
                </p>
                <p className="text-sm font-bold text-gray-700">
                  {toko.alamat || "Alamat belum diisi"}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="p-3 bg-green-50 text-green-600 rounded-2xl h-fit">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  WhatsApp
                </p>
                <p className="text-sm font-bold text-gray-700">
                  {toko.noWhatsapp}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-5">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Masa aktif &amp; kuota
              </h3>
              <p className="text-sm font-medium text-gray-500">
                Toko disembunyikan dari pembeli saat masa aktifnya habis.
              </p>
            </div>
            <TokoPlanControls
              tokoId={toko.id}
              activeUntil={toko.activeUntil}
              productLimit={toko.productLimit}
              productCount={toko._count.products}
              defaultLimit={defaultProductLimit}
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-900 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <h3 className="font-bold text-xl">Informasi Pemilik</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User size={18} className="text-brand-500" />
                  <p className="text-sm font-medium">
                    {toko.user?.name || "Nama tidak tersedia"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-brand-500" />
                  <p className="text-sm font-medium">{toko.user?.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar size={18} className="text-brand-500" />
                  <p className="text-sm font-medium">
                    Mendaftar:{" "}
                    {new Date(toko.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
              </div>
            </div>
            <div className="relative z-10 mt-6">
              <ResetPasswordButton
                variant="full"
                userId={toko.userId}
                name={toko.user?.name || toko.namaToko}
                fallbackWa={toko.noWhatsapp}
              />
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-10 text-white rotate-12">
              <Store size={150} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
