import type { Metadata } from "next";
import ContactBand from "@/components/info/ContactBand";
import InfoHeader from "@/components/info/InfoHeader";
import LegalDocument, { type Clause } from "@/components/info/LegalDocument";
import { A, P, Ul } from "@/components/info/prose";
import { LEGAL_UPDATED } from "@/lib/legal";
import { getSiteSettings } from "@/lib/site-settings";
import { buildWaLink } from "@/lib/wa";

export const metadata: Metadata = {
  title: "Kebijakan privasi",
  description:
    "Data apa yang disimpan, untuk apa dipakai, siapa yang bisa melihatnya, dan bagaimana kamu bisa mengubah atau menghapusnya.",
};

type DataRecord = {
  title: string;
  data: string;
  purpose: string;
  viewers: string;
};

const DataRecordCard = ({ record }: { record: DataRecord }) => (
  <div className="mt-4 rounded-2xl border-[1.5px] border-ink/20 bg-card p-5 first:mt-0">
    <h3 className="font-display text-lg font-extrabold">{record.title}</h3>
    <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm leading-relaxed sm:grid-cols-[8.5rem_minmax(0,1fr)]">
      <dt className="font-bold">Data</dt>
      <dd className="text-foreground/85">{record.data}</dd>
      <dt className="font-bold">Dipakai untuk</dt>
      <dd className="text-foreground/85">{record.purpose}</dd>
      <dt className="font-bold">Bisa dilihat oleh</dt>
      <dd className="text-foreground/85">{record.viewers}</dd>
    </dl>
  </div>
);

export default async function PrivacyPage() {
  const { siteName, adminWa } = await getSiteSettings();

  const records: DataRecord[] = [
    {
      title: "Akun",
      data: "Nama pengguna, email, sandi (disimpan dalam bentuk hash), foto profil, serta nomor WhatsApp dan alamat kalau kamu mengisinya di Pengaturan. Juga peran akun dan status verifikasi email.",
      purpose:
        "Masuk ke akun, verifikasi email, reset sandi, dan mengirim email layanan.",
      viewers: `Kamu dan admin ${siteName}.`,
    },
    {
      title: "Pesanan",
      data: "Nama dan nomor WhatsApp yang kamu isi, isi pesanan (produk, jumlah, harga saat dipesan), total, status, dan waktu. Terhubung ke akunmu kalau kamu login.",
      purpose:
        "Memproses pesanan, menampilkan riwayat, dan menghitung peringkat Mitra.",
      viewers: "Kamu (kalau login), penjual toko yang dipesan, dan admin.",
    },
    {
      title: "Toko dan produk (mitra)",
      data: "Nama toko, deskripsi, alamat, nomor WhatsApp toko, logo, serta foto dan data produk.",
      purpose: "Menampilkan toko dan produk di katalog.",
      viewers: "Publik, sesuai yang kamu isi di profil toko dan produk, serta admin.",
    },
    {
      title: "Data teknis",
      data: "Alamat IP beserta jumlah percobaan, dicatat untuk jangka pendek pada kegiatan seperti pendaftaran, pemesanan, dan permintaan reset sandi.",
      purpose: "Membatasi spam dan penyalahgunaan.",
      viewers: "Hanya sistem.",
    },
  ];

  const processors: { name: string; role: string }[] = [
    { name: "Neon", role: "basis data" },
    { name: "Vercel dan server pengelola sendiri", role: "hosting situs" },
    { name: "Cloudflare", role: "domain, jaringan, dan keamanan" },
    { name: "Cloudinary", role: "penyimpanan foto" },
    {
      name: "Penyedia layanan email (SMTP)",
      role: "mengirim email verifikasi dan reset sandi",
    },
  ];

  const clauses: Clause[] = [
    {
      id: "ringkas",
      title: "Ringkasnya",
      body: (
        <Ul>
          <li>
            Kami menyimpan data seperlunya: akun, pesanan, dan profil toko.
          </li>
          <li>
            Nama dan nomor WhatsApp pembeli dilihat penjual yang dipesan,
            supaya pesanan bisa diproses.
          </li>
          <li>
            Sandi disimpan dalam bentuk hash satu arah, jadi tidak bisa dibaca
            siapa pun.
          </li>
          <li>
            Kami tidak menjual data dan tidak memasang iklan atau pelacak
            analitik pihak ketiga di situs.
          </li>
          <li>
            Kamu bisa mengubah data di Pengaturan dan meminta penghapusan
            lewat admin.
          </li>
        </Ul>
      ),
    },
    {
      id: "data",
      title: "Data yang kami simpan",
      body: (
        <div>
          {records.map((record) => (
            <DataRecordCard key={record.title} record={record} />
          ))}
        </div>
      ),
    },
    {
      id: "penggunaan",
      title: "Untuk apa data dipakai",
      body: (
        <>
          <Ul>
            <li>Menjalankan akun dan proses masuk.</li>
            <li>Memproses dan menampilkan pesanan.</li>
            <li>
              Mengirim email layanan, yaitu verifikasi dan reset sandi. Bukan
              email promosi.
            </li>
            <li>Menjaga keamanan dan mencegah spam.</li>
            <li>
              Menyusun peringkat Mitra dari pesanan yang diterima pembeli.
            </li>
            <li>Memenuhi kewajiban hukum kalau diminta pihak berwenang.</li>
          </Ul>
          <P>
            Kami tidak menjual datamu dan tidak memakainya untuk iklan pihak
            ketiga.
          </P>
        </>
      ),
    },
    {
      id: "dibagikan",
      title: "Dengan siapa data dibagikan",
      body: (
        <>
          <P>
            <strong>Penjual.</strong> Saat kamu memesan, nama, nomor WhatsApp,
            dan isi pesananmu diberikan kepada penjual toko itu, lewat sistem
            dan lewat pesan WhatsApp yang kamu kirim sendiri. Setelah itu
            penjual memegang data tersebut untuk memproses pesananmu. Cara
            penjual menyimpannya di luar kendali kami.
          </P>
          <P>
            <strong>Penyedia layanan teknis.</strong> Pihak berikut membantu
            menjalankan {siteName} dan memproses data atas nama kami:
          </P>
          <Ul>
            {processors.map((item) => (
              <li key={item.name}>
                {item.name}: {item.role}
              </li>
            ))}
          </Ul>
          <P>
            <strong>WhatsApp.</strong> Percakapanmu dengan penjual berlangsung
            di WhatsApp (Meta) dan tunduk pada kebijakan mereka, bukan kebijakan
            ini.
          </P>
          <P>
            Kami membuka data kepada pihak berwenang hanya kalau diwajibkan
            hukum.
          </P>
        </>
      ),
    },
    {
      id: "cookie",
      title: "Cookie dan penyimpanan di perangkatmu",
      body: (
        <Ul>
          <li>
            <strong>Cookie sesi login.</strong> Wajib supaya kamu tetap masuk.
            Hilang saat kamu keluar atau saat masa berlakunya habis.
          </li>
          <li>
            <strong>Penyimpanan lokal browser.</strong> Isi keranjang, serta
            nama dan nomor WhatsApp yang kamu ketik di keranjang, disimpan di
            perangkatmu supaya tidak perlu mengisi ulang. Data ini tidak dikirim
            ke server sebelum kamu menekan tombol pesan. Hapus dengan
            membersihkan data situs di browser.
          </li>
          <li>Tidak ada cookie iklan atau pelacak lintas situs.</li>
        </Ul>
      ),
    },
    {
      id: "keamanan",
      title: "Keamanan",
      body: (
        <>
          <Ul>
            <li>Sambungan ke situs dienkripsi dengan HTTPS.</li>
            <li>Sandi disimpan sebagai hash bcrypt, bukan teks asli.</li>
            <li>
              Tautan verifikasi dan reset sandi disimpan sebagai hash, hanya
              berlaku sebentar (24 jam untuk verifikasi, 1 jam untuk reset),
              dan hanya bisa dipakai sekali.
            </li>
            <li>Akses ke data dibatasi sesuai peran akun.</li>
          </Ul>
          <P>
            Tidak ada sistem yang sepenuhnya aman. Keluar dari akunmu di
            perangkat umum dan jangan bagikan sandi atau tautan resetmu.
          </P>
        </>
      ),
    },
    {
      id: "penyimpanan",
      title: "Lama penyimpanan dan penghapusan",
      body: (
        <Ul>
          <li>Data akun disimpan selama akunmu aktif.</li>
          <li>
            Untuk menghapus akun, hubungi admin. Akunnya hilang, tetapi pesanan
            lamamu tetap ada di catatan toko dengan nama dan nomor yang dulu
            kamu isi. Minta admin menghapus atau menyamarkannya kalau perlu.
          </li>
          <li>
            Kalau sebuah toko dihapus, produk dan catatan pesanan toko itu ikut
            terhapus.
          </li>
          <li>
            Salinan cadangan dari penyedia basis data bisa bertahan beberapa
            waktu setelah penghapusan.
          </li>
        </Ul>
      ),
    },
    {
      id: "hakmu",
      title: "Hakmu atas data",
      body: (
        <Ul>
          <li>
            Lihat dan ubah nama, nomor WhatsApp, alamat, foto, dan sandi di
            Pengaturan akun.
          </li>
          <li>Minta salinan data atau penghapusan akun lewat admin.</li>
          <li>
            Berhenti memakai layanan kapan saja. Untuk menarik data, minta
            penghapusan akun.
          </li>
        </Ul>
      ),
    },
    {
      id: "anak",
      title: "Anak-anak",
      body: (
        <P>
          {siteName} ditujukan bagi pengguna yang cakap hukum. Anak di bawah 18
          tahun sebaiknya didampingi orang tua atau wali. Kalau kamu menemukan
          data anakmu di sini dan ingin menghapusnya, hubungi admin.
        </P>
      ),
    },
    {
      id: "perubahan",
      title: "Perubahan kebijakan",
      body: (
        <P>
          Kebijakan ini dapat berubah. Versi terbaru ada di halaman ini dengan
          tanggal pembaruan di bagian atas. Kalau kamu terus memakai{" "}
          {siteName} setelah perubahan, kamu dianggap menyetujuinya.
        </P>
      ),
    },
    {
      id: "kontak",
      title: "Kontak",
      body: (
        <P>
          Pertanyaan, permintaan data, atau permintaan hapus akun bisa kamu
          sampaikan ke admin
          {adminWa ? (
            <>
              {" "}
              lewat <A href={buildWaLink(adminWa)}>WhatsApp</A>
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
        title="Kebijakan privasi"
        intro={`Data apa yang disimpan ${siteName}, untuk apa dipakai, siapa yang bisa melihatnya, dan cara mengubah atau menghapusnya.`}
        meta={`Terakhir diperbarui ${LEGAL_UPDATED}`}
      />
      <LegalDocument clauses={clauses} />
      <ContactBand
        title="Ingin data akunmu diubah atau dihapus?"
        text="Hubungi admin lewat WhatsApp dan sebutkan email akunmu."
        siteName={siteName}
        adminWa={adminWa}
      />
    </main>
  );
}
