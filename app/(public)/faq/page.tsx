import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import ContactBand from "@/components/info/ContactBand";
import InfoHeader from "@/components/info/InfoHeader";
import { serializeJsonLd } from "@/lib/json-ld";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Pusat bantuan",
  description:
    "Jawaban untuk pertanyaan seputar memesan, pembayaran, akun, dan membuka toko.",
};

type Faq = { q: string; a: string };
type Group = { id: string; title: string; items: Faq[] };

export default async function PusatBantuanPage() {
  const { siteName, adminWa, apkUrl } = await getSiteSettings();

  const groups: Group[] = [
    {
      id: "memesan",
      title: "Memesan",
      items: [
        {
          q: "Apakah harus punya akun untuk memesan?",
          a: "Tidak. Cukup isi nama dan nomor WhatsApp di keranjang. Dengan akun, kamu bisa memantau semua pesanan di halaman Pesanan saya.",
        },
        {
          q: "Kenapa memesannya lewat WhatsApp?",
          a: `${siteName} mempertemukan kamu dengan pembuat produknya. Harga akhir, ongkos kirim, dan cara bayar dibicarakan langsung dengan penjual di WhatsApp, jadi bisa disesuaikan dengan kebutuhanmu.`,
        },
        {
          q: "Apa yang terjadi setelah saya menekan tombol pesan?",
          a: "Pesananmu tercatat dengan kode seperti #K3X9A, produknya keluar dari keranjang, dan WhatsApp penjual terbuka dengan pesan yang sudah terisi. Kirim pesan itu supaya penjual tahu ada pesanan baru.",
        },
        {
          q: "Barangnya diantar atau harus diambil?",
          a: "Tergantung tokonya. Setiap toko memilih cara yang dilayani: ambil di warung, diantar, atau keduanya. Cara yang tersedia terlihat di halaman toko dan di keranjang. Kalau memilih diantar, tulis alamatmu di keranjang. Alamat itu hanya ikut di pesan WhatsApp ke penjual dan tidak disimpan di situs.",
        },
        {
          q: "Apakah stok langsung berkurang saat saya memesan?",
          a: "Belum. Stok berkurang saat penjual mengonfirmasi pesananmu. Karena itu stok bisa habis sebelum pesananmu dikonfirmasi, dan penjual akan mengabari lewat WhatsApp.",
        },
        {
          q: "Berapa lama pesanan menunggu penjual?",
          a: "Paling lama 2 hari. Pesanan yang belum diproses penjual dalam 2 hari dibatalkan otomatis. Kamu bisa memesan lagi atau menghubungi penjual lewat WhatsApp.",
        },
        {
          q: "Kenapa saya tidak bisa membuat pesanan baru?",
          a: "Satu pembeli hanya boleh punya 3 pesanan yang masih menunggu di satu toko. Tunggu salah satunya diproses atau batal otomatis. Ada juga batas jumlah pesanan per jam untuk mencegah spam, jadi coba lagi beberapa saat kemudian.",
        },
        {
          q: "Bagaimana melihat status pesanan?",
          a: "Login, lalu buka halaman Pesanan saya (tab Pesanan di HP atau menu akun di desktop). Status yang muncul: menunggu penjual, dikonfirmasi penjual, dibatalkan, batal otomatis, dan diterima.",
        },
        {
          q: "Apa itu konfirmasi diterima?",
          a: "Setelah barang sampai, penjual mengirim tautan konfirmasi lewat WhatsApp. Buka tautan itu dan tekan Sudah diterima, atau tekan tombolnya di Pesanan saya kalau kamu login. Konfirmasimu yang dihitung untuk peringkat Mitra, jadi tekan hanya setelah barang benar-benar sampai.",
        },
      ],
    },
    {
      id: "pembayaran",
      title: "Pembayaran dan pengiriman",
      items: [
        {
          q: "Bagaimana cara membayar?",
          a: `Langsung ke penjual dengan cara yang kalian sepakati di WhatsApp, misalnya transfer bank, e-wallet, atau bayar di tempat kalau penjual melayani. Pembayaran tidak lewat ${siteName}.`,
        },
        {
          q: "Apakah harga di halaman produk sudah termasuk ongkos kirim?",
          a: "Belum. Harga di halaman produk adalah harga barang. Ongkos kirim atau pengambilan di tempat kamu bicarakan dengan penjual.",
        },
        {
          q: "Bagaimana kalau barang tidak sesuai atau tidak dikirim?",
          a: `${siteName} tidak memegang uang pembeli dan bukan pihak dalam jual-beli, jadi tidak ada pengembalian dana otomatis. Selesaikan dulu dengan penjual lewat WhatsApp. Kalau ada penipuan, laporkan ke admin dengan bukti chat. Admin bisa menindak mitra yang melanggar.`,
        },
        {
          q: "Bagaimana menghindari penipuan?",
          a: "Bayar hanya ke rekening atau nomor yang disebut penjual lewat nomor WhatsApp toko di profilnya. Waspadai permintaan yang mendesak atau yang mengajak pindah ke nomor lain.",
        },
      ],
    },
    {
      id: "akun",
      title: "Akun",
      items: [
        {
          q: "Bagaimana cara mendaftar dan masuk?",
          a: "Daftar dengan nama pengguna, email, dan sandi. Masuk dengan email dan sandi yang sama.",
        },
        {
          q: "Email verifikasi tidak masuk, bagaimana?",
          a: "Cek folder spam. Kamu juga bisa kirim ulang dari banner di bagian atas halaman, maksimal 3 kali per jam. Tautan verifikasi berlaku 24 jam.",
        },
        {
          q: "Saya lupa sandi.",
          a: "Di halaman masuk, pilih tautan lupa sandi, isi emailmu, lalu ikuti tautan yang dikirim. Tautan berlaku 1 jam dan hanya bisa dipakai sekali.",
        },
        {
          q: "Bagaimana mengubah nama, nomor WhatsApp, atau alamat?",
          a: "Buka Pengaturan akun dari menu akun. Di sana kamu juga bisa mengganti foto dan sandi.",
        },
        {
          q: "Bagaimana menghapus akun?",
          a: "Hubungi admin lewat WhatsApp. Lihat Kebijakan Privasi untuk apa yang terjadi pada pesanan lama.",
        },
      ],
    },
    {
      id: "mitra",
      title: "Membuka toko",
      items: [
        {
          q: "Bagaimana cara menjadi mitra?",
          a: `Daftar akun dan verifikasi emailmu, lalu tekan tombol bergabung sebagai mitra di beranda ${siteName}. Lengkapi profil tokomu, lalu tambah produk.`,
        },
        {
          q: "Kenapa toko atau produk saya belum tampil?",
          a: "Produk baru ditinjau admin sebelum tampil. Toko juga baru tampil ke publik setelah diverifikasi admin dan selama masa aktifnya belum habis. Status produk bisa kamu lihat di dashboard toko.",
        },
        {
          q: "Apa itu masa aktif toko dan batas produk?",
          a: "Admin mengatur masa aktif toko (misalnya masa percobaan) dan jumlah maksimal produk. Kalau masa aktif habis, toko tidak tampil sampai diperpanjang admin. Datamu tidak dihapus.",
        },
        {
          q: "Bagaimana memproses pesanan masuk?",
          a: "Buka menu Orderan di dashboard toko. Tekan Konfirmasi untuk menerima pesanan (stok berkurang) atau batalkan kalau tidak bisa dipenuhi. Tombol Hubungi pembeli membuka WhatsApp dengan pesan yang sudah terisi. Setelah barang sampai, kirim tautan konfirmasi diterima ke pembeli.",
        },
        {
          q: "Bagaimana peringkat Mitra dihitung?",
          a: "Dari jumlah pesanan yang sudah dikonfirmasi diterima oleh pembeli. Pesanan palsu atau pesanan dari toko sendiri tidak dihitung, dan merekayasa peringkat melanggar Syarat dan Ketentuan.",
        },
      ],
    },
    ...(apkUrl
      ? [
          {
            id: "aplikasi",
            title: "Aplikasi Android",
            items: [
              {
                q: "Bagaimana memasang aplikasi Android?",
                a: "Buka menu Akun, pilih Pasang aplikasi Android, lalu unduh dan pasang berkasnya. Kalau Android menanyakan izin pemasangan dari sumber lain, izinkan untuk berkas ini.",
              },
              {
                q: "Apakah akun dan pesanan di aplikasi sama dengan di situs?",
                a: "Ya. Aplikasi membuka situs yang sama, jadi akun, keranjang tersimpan, dan pesananmu sama. Isi aplikasi ikut diperbarui saat situs diperbarui.",
              },
            ],
          },
        ]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups.flatMap((group) =>
      group.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    ),
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <InfoHeader
        title="Pusat bantuan"
        intro="Jawaban untuk pertanyaan yang paling sering muncul. Kalau belum ketemu, tanya admin lewat WhatsApp."
      />

      <nav aria-label="Topik" className="mt-8 flex flex-wrap gap-2">
        {groups.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="rounded-full border-[1.5px] border-ink bg-card px-4 py-1.5 text-sm font-bold transition-colors hover:bg-brand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {group.title}
          </a>
        ))}
      </nav>

      <div className="mt-12 space-y-14">
        {groups.map((group) => (
          <section key={group.id} id={group.id} className="scroll-mt-24">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">
              {group.title}
            </h2>
            <div className="mt-4 border-t-[1.5px] border-ink">
              {group.items.map((item) => (
                <details
                  key={item.q}
                  className="group border-b border-ink/15"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                    />
                  </summary>
                  <p className="pb-5 leading-relaxed text-foreground/80">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <ContactBand
        title="Belum ketemu jawabannya?"
        text="Tanya admin lewat WhatsApp. Sebutkan kode pesanan kalau pertanyaannya soal pesanan."
        siteName={siteName}
        adminWa={adminWa}
      />

      <p className="mt-8 text-sm text-muted-foreground">
        Baca juga{" "}
        <Link href="/terms" className="font-semibold underline underline-offset-4">
          Syarat dan Ketentuan
        </Link>{" "}
        dan{" "}
        <Link href="/privacy" className="font-semibold underline underline-offset-4">
          Kebijakan Privasi
        </Link>
        .
      </p>
    </main>
  );
}
