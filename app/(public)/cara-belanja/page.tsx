import {
  Search,
  ShoppingCart,
  MessageCircle,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { buildWaLink } from "@/lib/wa";

export default async function CaraBelanjaPage() {
  const { siteName, adminWa } = await getSiteSettings();

  const steps = [
    {
      icon: <Search size={32} />,
      title: "Cari Produk",
      desc: "Telusuri berbagai produk UMKM unggulan melalui kolom pencarian atau filter kategori yang tersedia.",
      color: "bg-blue-500",
    },
    {
      icon: <ShoppingCart size={32} />,
      title: "Masukkan Keranjang",
      desc: "Pilih varian atau jumlah yang diinginkan, lalu klik 'Tambah ke Keranjang' untuk mengumpulkan belanjaan Anda.",
      color: "bg-purple-500",
    },
    {
      icon: <MessageCircle size={32} />,
      title: "Checkout via WA",
      desc: "Klik tombol Checkout WhatsApp. Sistem akan mencatat pesanan Anda dan membuka chat otomatis ke penjual.",
      color: "bg-green-500",
    },
    {
      icon: <CheckCircle size={32} />,
      title: "Konfirmasi & Bayar",
      desc: "Selesaikan detail pengiriman dan pembayaran langsung dengan penjual di WhatsApp. Aman dan kekeluargaan!",
      color: "bg-brand-500",
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 py-16">
      <div className="text-center mb-20 space-y-4">
        <h1 className="text-5xl font-bold italic tracking-tighter">
          Gampang Banget <br />
          <span className="text-brand-600">Cara Belanjanya!</span>
        </h1>
        <p className="text-gray-500 font-medium max-w-lg mx-auto">
          Ikuti 4 langkah mudah berikut untuk mendapatkan produk UMKM terbaik
          dari desa langsung ke rumah Anda.
        </p>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
        {steps.map((step, index) => (
          <div
            key={index}
            className="relative p-10 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm hover:shadow-2xl hover:shadow-brand-200/20 transition-all group overflow-hidden"
          >
            <span className="absolute -top-4 -right-4 text-[120px] font-bold text-gray-50 dark:text-gray-800/30 group-hover:text-brand-500/10 transition-colors z-0">
              {index + 1}
            </span>

            <div className="relative z-10 space-y-6">
              <div
                className={`w-16 h-16 ${step.color} text-white rounded-2xl flex items-center justify-center shadow-lg transform group-hover:rotate-6 transition-transform`}
              >
                {step.icon}
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold tracking-tight">
                  {step.title}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-24 p-12 bg-gray-900 dark:bg-brand-600 rounded-3xl text-center space-y-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white italic tracking-tight">
            Sudah Paham Caranya? <br /> Yuk, Mulai Belanja Sekarang!
          </h2>
          <div className="flex flex-col md:flex-row gap-4 justify-center mt-10">
            <Link
              href="/"
              className="px-10 py-5 bg-white text-gray-900 rounded-2xl font-bold hover:bg-brand-100 transition-all flex items-center justify-center gap-2"
            >
              Lihat Semua Produk <ArrowRight size={20} />
            </Link>
            {adminWa && (
              <Link
                href={buildWaLink(
                  adminWa,
                  `Halo Admin ${siteName}, saya ingin bertanya tentang produk.`,
                )}
                className="px-10 py-5 bg-transparent border-2 border-white/20 text-white rounded-2xl font-bold hover:bg-white/10 transition-all"
              >
                Tanya Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mt-16 text-center">
        <div className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800 rounded-full text-xs font-bold text-gray-500 uppercase tracking-widest">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
          Sistem kami mencatat stok secara otomatis saat Anda Checkout WA
        </div>
      </div>
    </main>
  );
}
