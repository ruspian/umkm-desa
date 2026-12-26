import type { Metadata } from "next";
import ContactBand from "@/components/info/ContactBand";
import InfoHeader from "@/components/info/InfoHeader";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Cara belanja",
  description:
    "Langkah memesan produk UMKM lewat WhatsApp: cari produk, isi keranjang, kirim pesanan, lalu konfirmasi saat barang sampai.",
};

export default async function CaraBelanjaPage() {
  const { siteName, adminWa } = await getSiteSettings();

  const steps = [
    {
      title: "Cari produk",
      body: "Telusuri produk lewat kolom pencarian atau saring menurut kategori. Buka halaman produk untuk melihat foto, harga, stok, dan toko pembuatnya.",
    },
    {
      title: "Masukkan ke keranjang",
      body: "Pilih jumlahnya, lalu tekan Tambah ke keranjang. Keranjang boleh berisi produk dari beberapa toko, tetapi tiap toko dipesan terpisah.",
    },
    {
      title: "Isi data dan kirim pesanan",
      body: "Di keranjang, isi nama dan nomor WhatsApp. Pilih ambil di warung atau diantar sesuai layanan toko (kalau diantar, tulis alamatmu), lalu tekan tombol pesan pada toko yang kamu pilih. Tidak perlu punya akun. Pesananmu tercatat dengan kode seperti #K3X9A, dan WhatsApp penjual terbuka dengan pesan yang sudah terisi. Kirim pesan itu supaya penjual tahu.",
    },
    {
      title: "Tunggu penjual mengonfirmasi",
      body: "Penjual membalas lewat WhatsApp dengan total pesanan dan cara kamu menerima barangnya. Stok baru berkurang saat penjual mengonfirmasi. Ongkos kirim (kalau ada) dan cara bayar kamu sepakati langsung dengan penjual.",
    },
    {
      title: "Terima barang, lalu konfirmasi",
      body: "Setelah barang sampai, buka tautan konfirmasi yang dikirim penjual di WhatsApp, lalu tekan Sudah diterima. Kalau kamu login, tombol yang sama ada di halaman Pesanan saya.",
    },
  ];

  const rules = [
    {
      lead: "Menunggu paling lama 2 hari.",
      text: "Pesanan yang belum diproses penjual dalam 2 hari dibatalkan otomatis. Kamu bisa memesan lagi atau menghubungi penjual.",
    },
    {
      lead: "Maksimal 3 pesanan menunggu per toko.",
      text: "Ada juga batas jumlah pesanan per jam untuk mencegah spam. Kalau terkena batas, coba lagi beberapa saat kemudian.",
    },
    {
      lead: "Pembayaran di luar situs.",
      text: `${siteName} tidak menerima uang. Bayar hanya ke rekening atau nomor yang disebut penjual lewat WhatsApp toko yang tertera di profilnya.`,
    },
    {
      lead: "Toko sendiri tidak bisa dipesan.",
      text: "Penjual tidak bisa memesan dari tokonya sendiri, supaya peringkat Mitra tetap jujur.",
    },
    {
      lead: "Pantau di Pesanan saya.",
      text: "Login untuk melihat status semua pesananmu: menunggu, dikonfirmasi penjual, dibatalkan, atau diterima.",
    },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <InfoHeader
        title="Cara belanja"
        intro={`Pesan langsung dari pembuat produknya lewat WhatsApp. Lima langkah dari cari sampai barang sampai di ${siteName}.`}
      />

      <ol className="mt-10">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="relative pb-10 pl-14 last:pb-0 before:absolute before:top-10 before:bottom-1 before:left-[1.05rem] before:w-[1.5px] before:bg-ink/20 last:before:hidden"
          >
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 flex size-9 items-center justify-center rounded-full border-[1.5px] border-ink bg-brand-200 font-display font-extrabold"
            >
              {index + 1}
            </span>
            <h2 className="font-display text-xl font-extrabold tracking-tight">
              {step.title}
            </h2>
            <p className="mt-2 max-w-xl leading-relaxed text-foreground/80">
              {step.body}
            </p>
          </li>
        ))}
      </ol>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">
          Yang perlu kamu tahu
        </h2>
        <ul className="mt-6 grid gap-x-12 gap-y-6 sm:grid-cols-2">
          {rules.map((rule) => (
            <li key={rule.lead} className="border-t-[1.5px] border-ink pt-4">
              <p className="font-bold">{rule.lead}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {rule.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <ContactBand
        title="Siap belanja?"
        text="Lihat produk dari mitra UMKM, atau tanya admin kalau ada yang belum jelas."
        siteName={siteName}
        adminWa={adminWa}
        primary={{ href: "/produk", label: "Lihat produk" }}
      />
    </main>
  );
}
