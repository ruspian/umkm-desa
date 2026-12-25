import type { Metadata } from "next";
import ContactBand from "@/components/info/ContactBand";
import InfoHeader from "@/components/info/InfoHeader";
import LegalDocument, { type Clause } from "@/components/info/LegalDocument";
import { A, P, Ul } from "@/components/info/prose";
import { LEGAL_UPDATED } from "@/lib/legal";
import { getSiteSettings } from "@/lib/site-settings";
import { buildWaLink } from "@/lib/wa";

export const metadata: Metadata = {
  title: "Syarat dan ketentuan",
  description:
    "Aturan memakai platform: hak dan kewajiban pembeli dan mitra, pembayaran, barang terlarang, dan batas tanggung jawab.",
};

export default async function TermsPage() {
  const { siteName, adminWa } = await getSiteSettings();

  const clauses: Clause[] = [
    {
      id: "layanan",
      title: "Tentang layanan",
      body: (
        <>
          <P>
            {siteName} adalah platform yang mempertemukan pembeli dengan pelaku
            UMKM (disebut mitra). Kami menyediakan katalog produk, pencatatan
            pesanan, dan dashboard untuk penjual.
          </P>
          <P>
            {siteName} bukan penjual dan bukan pihak dalam jual-beli antara
            pembeli dan mitra. Kami tidak memegang uang pembeli, tidak mengirim
            barang, dan tidak menjamin kualitas barang. Pembayaran dan
            pengiriman dilakukan langsung antara pembeli dan penjual di luar{" "}
            {siteName}.
          </P>
          <P>
            Dengan memakai situs atau aplikasi {siteName}, kamu menyetujui
            ketentuan ini. Kalau tidak setuju, mohon berhenti menggunakannya.
          </P>
        </>
      ),
    },
    {
      id: "akun",
      title: "Akun",
      body: (
        <Ul>
          <li>
            Pembeli boleh memesan tanpa akun. Akun dibutuhkan untuk melihat
            riwayat pesanan dan untuk membuka toko.
          </li>
          <li>
            Isi data dengan benar dan jaga kerahasiaan sandimu. Semua kegiatan
            dari akunmu menjadi tanggung jawabmu.
          </li>
          <li>
            Satu orang satu akun. Jangan memakai identitas orang lain.
          </li>
          <li>
            Email harus terverifikasi sebelum kamu membuka toko. Tautan
            verifikasi berlaku 24 jam.
          </li>
          <li>
            Pengguna di bawah 18 tahun sebaiknya didampingi orang tua atau
            wali.
          </li>
        </Ul>
      ),
    },
    {
      id: "pembeli",
      title: "Ketentuan untuk pembeli",
      body: (
        <Ul>
          <li>
            Isi nama dan nomor WhatsApp yang benar dan bisa dihubungi. Penjual
            memakai nomor itu untuk memproses pesananmu.
          </li>
          <li>
            Pesanan di {siteName} adalah permintaan membeli. Jual-beli berlaku
            setelah kamu dan penjual sepakat di WhatsApp tentang harga, ongkos
            kirim, dan cara bayar.
          </li>
          <li>
            Pesanan yang belum diproses penjual dalam 2 hari dibatalkan
            otomatis.
          </li>
          <li>
            Satu pembeli maksimal punya 3 pesanan menunggu di satu toko, dan
            ada batas jumlah pesanan per jam untuk mencegah spam.
          </li>
          <li>
            Dilarang membuat pesanan palsu atau main-main, mengirim spam, atau
            memesan dari toko sendiri.
          </li>
          <li>
            Tekan Sudah diterima hanya setelah barang benar-benar sampai.
          </li>
        </Ul>
      ),
    },
    {
      id: "mitra",
      title: "Ketentuan untuk mitra",
      body: (
        <Ul>
          <li>
            Isi profil toko, harga, stok, dan deskripsi produk dengan jujur,
            dan perbarui kalau berubah.
          </li>
          <li>
            Produk baru ditinjau admin sebelum tampil, dan admin dapat
            menyetujui atau menolaknya. Toko tampil ke publik setelah
            diverifikasi admin dan selama masa aktifnya belum habis.
          </li>
          <li>
            Masa aktif toko dan batas jumlah produk diatur admin dan bisa
            berbeda antar toko.
          </li>
          <li>
            Proses pesanan masuk dengan cepat: konfirmasi (stok berkurang) atau
            batalkan, dan kabari pembeli lewat WhatsApp. Kirim tautan
            konfirmasi diterima setelah barang sampai.
          </li>
          <li>
            Kamu bertanggung jawab atas barang, kualitas, pengiriman, perizinan
            usaha, dan layanan setelah penjualan.
          </li>
          <li>
            Peringkat Mitra dihitung dari pesanan yang dikonfirmasi diterima
            oleh pembeli. Dilarang merekayasa peringkat, misalnya dengan
            pesanan palsu atau meminta pembeli menekan konfirmasi sebelum
            barang sampai.
          </li>
        </Ul>
      ),
    },
    {
      id: "larangan",
      title: "Barang dan perilaku yang dilarang",
      body: (
        <>
          <P>Dilarang menjual atau mempromosikan:</P>
          <Ul>
            <li>
              barang yang dilarang hukum Indonesia, termasuk narkotika, senjata,
              dan barang curian;
            </li>
            <li>barang palsu atau yang melanggar hak cipta dan merek;</li>
            <li>
              barang berbahaya atau yang wajib berizin tetapi tidak berizin;
            </li>
            <li>
              konten yang menipu, menyesatkan, bermuatan SARA, atau pornografi.
            </li>
          </Ul>
          <P>Semua pengguna juga dilarang:</P>
          <Ul>
            <li>mengganggu sistem atau mencoba masuk tanpa izin;</li>
            <li>mengambil data situs secara massal dengan alat otomatis;</li>
            <li>memakai {siteName} untuk spam atau penipuan;</li>
            <li>menyebarkan data pribadi orang lain.</li>
          </Ul>
        </>
      ),
    },
    {
      id: "pembayaran",
      title: "Pembayaran dan pengiriman",
      body: (
        <>
          <P>
            Pembayaran dan pengiriman dilakukan langsung antara pembeli dan
            penjual lewat WhatsApp. {siteName} tidak menerima atau menahan
            pembayaran dan tidak menjadi penengah otomatis.
          </P>
          <Ul>
            <li>
              Bayar hanya ke rekening atau nomor yang disebut penjual lewat
              nomor WhatsApp toko yang tertera di profilnya.
            </li>
            <li>
              Waspadai permintaan yang mendesak atau yang mengajak pindah ke
              nomor lain.
            </li>
            <li>
              Kalau terjadi penipuan, laporkan ke admin dengan bukti chat.
              Admin dapat menindak mitra yang melanggar, tetapi tidak dapat
              mengembalikan uang.
            </li>
          </Ul>
        </>
      ),
    },
    {
      id: "konten",
      title: "Konten dan hak cipta",
      body: (
        <>
          <P>
            Foto, nama, dan deskripsi yang diunggah tetap milik pemiliknya.
            Dengan mengunggahnya, mitra memberi {siteName} izin untuk
            menampilkannya di situs dan aplikasi, termasuk pada pratinjau
            tautan dan hasil pencarian, selama toko aktif.
          </P>
          <P>
            Mitra menjamin berhak memakai konten yang diunggah. Nama, logo, dan
            desain {siteName} milik pengelola dan tidak boleh disalin tanpa
            izin.
          </P>
        </>
      ),
    },
    {
      id: "penindakan",
      title: "Moderasi dan penonaktifan",
      body: (
        <>
          <P>
            Admin berhak menolak atau menghapus produk, menonaktifkan toko,
            dan menutup akun yang melanggar ketentuan ini. Pelanggaran berat
            seperti penipuan atau barang terlarang dapat ditindak tanpa
            pemberitahuan lebih dulu.
          </P>
          <P>
            Toko yang masa aktifnya habis tidak tampil sampai diperpanjang.
            Datanya tidak dihapus.
          </P>
        </>
      ),
    },
    {
      id: "tanggung-jawab",
      title: "Batas tanggung jawab",
      body: (
        <>
          <P>
            Layanan diberikan apa adanya. Kami berusaha menjaga situs tetap
            berjalan, tetapi tidak menjamin tanpa gangguan, misalnya karena
            perawatan, gangguan jaringan, atau masalah pada pihak ketiga.
          </P>
          <P>
            Sejauh diizinkan hukum, {siteName} tidak bertanggung jawab atas:
          </P>
          <Ul>
            <li>
              kerugian dari transaksi antara pembeli dan penjual, termasuk
              barang yang tidak sesuai, terlambat, atau tidak dikirim;
            </li>
            <li>penipuan oleh pihak lain;</li>
            <li>kerugian karena sandi atau tautan pribadimu bocor;</li>
            <li>
              gangguan layanan pihak ketiga seperti WhatsApp dan penyedia
              hosting.
            </li>
          </Ul>
        </>
      ),
    },
    {
      id: "perubahan",
      title: "Perubahan ketentuan",
      body: (
        <P>
          Ketentuan ini dapat berubah. Versi terbaru selalu ada di halaman ini
          dengan tanggal pembaruan di bagian atas. Kalau kamu terus memakai{" "}
          {siteName} setelah perubahan, kamu dianggap menyetujuinya.
        </P>
      ),
    },
    {
      id: "hukum",
      title: "Hukum yang berlaku",
      body: (
        <P>
          Ketentuan ini tunduk pada hukum Republik Indonesia. Perselisihan
          diusahakan selesai lewat musyawarah. Kalau tidak berhasil, diselesaikan
          lewat jalur hukum yang berlaku di Indonesia.
        </P>
      ),
    },
    {
      id: "kontak",
      title: "Kontak",
      body: (
        <P>
          Pertanyaan tentang ketentuan ini bisa kamu sampaikan ke admin
          {adminWa ? (
            <>
              {" "}
              lewat{" "}
              <A href={buildWaLink(adminWa)}>WhatsApp</A>
            </>
          ) : null}
          .
        </P>
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <InfoHeader
        title="Syarat dan ketentuan"
        intro={`Aturan main memakai ${siteName}, untuk pembeli maupun mitra. Baca sebentar sebelum memesan atau membuka toko.`}
        meta={`Terakhir diperbarui ${LEGAL_UPDATED}`}
      />
      <LegalDocument clauses={clauses} />
      <ContactBand
        title="Ada poin yang kurang jelas?"
        text="Tanya admin sebelum kamu memesan atau membuka toko."
        siteName={siteName}
        adminWa={adminWa}
      />
    </main>
  );
}
