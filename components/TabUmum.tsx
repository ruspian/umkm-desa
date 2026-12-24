import { SaveGeneralConfig } from "@/lib/action";
import { UmumType } from "@/types/web.config";
import { Download, Globe, Save, Shield, Smartphone, Store } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const TabUmum = ({ webConfig }: { webConfig: UmumType }) => {
  const [formData, setFormData] = useState({
    id: webConfig?.id || "",
    name: webConfig?.siteName || "",
    slogan: webConfig?.slogan || "",
    phone: webConfig?.contactWa || "",
    apkUrl: webConfig?.apkUrl || "",
  });
  const [isMaintenance, setIsMaintenance] = useState(webConfig?.isMaintenance);
  const [isRegister, setIsRegister] = useState(webConfig?.isOpenRegistration);
  const [isSellerRegister, setIsSellerRegister] = useState(
    webConfig?.isOpenSellerRegistration ?? true,
  );
  const [trialDays, setTrialDays] = useState(String(webConfig?.trialDays ?? 0));
  const [productLimit, setProductLimit] = useState(
    webConfig?.defaultProductLimit ? String(webConfig.defaultProductLimit) : "",
  );

  const handleChangeInput = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trial = Number(trialDays.trim() === "" ? 0 : trialDays);
    const limit = productLimit.trim() === "" ? null : Number(productLimit);

    if (!Number.isFinite(trial) || (limit !== null && !Number.isFinite(limit))) {
      toast.error("Masa percobaan dan batas produk harus berupa angka.");
      return;
    }

    const payload = {
      id: formData.id,
      siteName: formData.name,
      slogan: formData.slogan,
      contactWa: formData.phone,
      isMaintenance: isMaintenance,
      isOpenRegistration: isRegister,
      isOpenSellerRegistration: isSellerRegister,
      apkUrl: formData.apkUrl,
      trialDays: trial,
      defaultProductLimit: limit,
    };

    toast.promise(SaveGeneralConfig(payload), {
      loading: "Memproses perubahan...",
      success: (res) => res.message,
      error: (err) => err.message,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div data-reveal className="bg-white rounded-3xl p-8 md:p-12 pop-card">
          <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
            <Globe className="text-brand-600" /> Identitas Platform
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted-foreground ml-1">
                Nama Platform
              </label>
              <input
                type="text"
                value={formData?.name}
                onChange={(e) => handleChangeInput("name", e.target.value)}
                className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted-foreground ml-1">
                Slogan
              </label>
              <input
                type="text"
                value={formData?.slogan}
                onChange={(e) => handleChangeInput("slogan", e.target.value)}
                className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
              />
            </div>
            <div className="md:col-span-2 space-y-3">
              <label className="text-xs font-bold text-muted-foreground ml-1">
                WhatsApp Admin
              </label>
              <p className="text-xs text-muted-foreground ml-1 -mt-1">
                Dipakai untuk tombol &quot;Hubungi Admin&quot;, pendaftaran
                penjual, dan permintaan reset password. Bisa diganti kapan saja.
              </p>
              <div className="relative">
                <Smartphone
                  className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={20}
                />
                <input
                  type="text"
                  value={formData?.phone}
                  onChange={(e) => handleChangeInput("phone", e.target.value)}
                  className="w-full pl-16 pr-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
                />
              </div>
            </div>
          </div>
        </div>

        <div data-reveal className="bg-white rounded-3xl p-8 md:p-12 pop-card">
          <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
            <Shield className="text-brand-600" /> Pengaturan Publik
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-6 rounded-3xl border border-ink/10">
              <div>
                <p className="font-bold text-foreground">
                  Pendaftaran Akun Baru
                </p>
                <p className="text-sm text-muted-foreground font-medium">
                  Izinkan orang membuat akun di situs ini.
                </p>
              </div>
              <div
                onClick={() => setIsRegister(!isRegister)}
                className={`w-14 h-8 rounded-full p-1 transition-all cursor-pointer ${isRegister ?"bg-brand-600" : "bg-gray-200 "}`}
              >
                <div
                  className={`w-6 h-6 bg-white rounded-full transition-all ${isRegister ?"translate-x-6" : "translate-x-0"}`}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-6 rounded-3xl border border-ink/10">
              <div>
                <p className="font-bold text-foreground">
                  Daftar Penjual Mandiri
                </p>
                <p className="text-sm text-muted-foreground font-medium">
                  Pengguna bisa langsung mendaftar jadi penjual. Toko tetap
                  perlu kamu verifikasi sebelum bisa berjualan.
                </p>
              </div>
              <div
                onClick={() => setIsSellerRegister(!isSellerRegister)}
                className={`w-14 h-8 rounded-full p-1 transition-all cursor-pointer shrink-0 ${isSellerRegister ?"bg-brand-600" : "bg-gray-200 "}`}
              >
                <div
                  className={`w-6 h-6 bg-white rounded-full transition-all ${isSellerRegister ?"translate-x-6" : "translate-x-0"}`}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-6 rounded-3xl border border-ink/10">
              <div>
                <p className="font-bold text-foreground">
                  Mode Pemeliharaan
                </p>
                <p className="text-sm text-muted-foreground font-medium">
                  Tampilkan halaman &quot;Under Maintenance&quot; ke publik.
                </p>
              </div>
              <div
                onClick={() => setIsMaintenance(!isMaintenance)}
                className={`w-14 h-8 rounded-full p-1 transition-all cursor-pointer ${isMaintenance ?"bg-brand-600" : "bg-gray-200 "}`}
              >
                <div
                  className={`w-6 h-6 bg-white rounded-full transition-all ${isMaintenance ?"translate-x-6" : "translate-x-0"}`}
                />
              </div>
            </div>
          </div>
        </div>
        <div data-reveal className="bg-white rounded-3xl p-8 md:p-12 pop-card">
          <h3 className="text-2xl font-bold mb-2 flex items-center gap-3">
            <Store className="text-brand-600" /> Paket Toko
          </h3>
          <p className="text-sm text-muted-foreground font-medium mb-8">
            Berlaku untuk toko yang diverifikasi setelah ini. Masa aktif dan
            kuota tiap toko bisa diatur sendiri-sendiri di menu Toko.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label
                htmlFor="trialDays"
                className="text-xs font-bold text-muted-foreground ml-1"
              >
                Masa percobaan (hari)
              </label>
              <input
                id="trialDays"
                type="number"
                min={0}
                max={365}
                inputMode="numeric"
                value={trialDays}
                onChange={(e) => setTrialDays(e.target.value)}
                className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
              />
              <p className="text-xs text-muted-foreground ml-1">
                Isi 0 agar toko tanpa batas waktu. Kalau diisi, toko aktif
                sekian hari sejak diverifikasi lalu disembunyikan sampai
                diperpanjang.
              </p>
            </div>
            <div className="space-y-3">
              <label
                htmlFor="productLimit"
                className="text-xs font-bold text-muted-foreground ml-1"
              >
                Batas produk per toko
              </label>
              <input
                id="productLimit"
                type="number"
                min={1}
                inputMode="numeric"
                placeholder="Kosong = tanpa batas"
                value={productLimit}
                onChange={(e) => setProductLimit(e.target.value)}
                className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
              />
              <p className="text-xs text-muted-foreground ml-1">
                Batas bawaan untuk paket gratis. Toko tertentu bisa diberi
                kuota lebih besar dari menu Toko.
              </p>
            </div>
          </div>
        </div>

        <div data-reveal className="bg-white rounded-3xl p-8 md:p-12 pop-card">
          <h3 className="text-2xl font-bold mb-2 flex items-center gap-3">
            <Download className="text-brand-600" /> Aplikasi Android
          </h3>
          <p className="text-sm text-muted-foreground font-medium mb-8">
            Isi dengan link berkas APK (mis. dari halaman Releases GitHub) supaya
            menu &quot;Aplikasi&quot; muncul di situs. Kosongkan untuk
            menyembunyikannya.
          </p>
          <div className="space-y-3">
            <label
              htmlFor="apkUrl"
              className="text-xs font-bold text-muted-foreground ml-1"
            >
              Link unduh APK
            </label>
            <input
              id="apkUrl"
              type="url"
              inputMode="url"
              placeholder="https://github.com/.../releases/latest/download/AsliSini.apk"
              value={formData.apkUrl}
              onChange={(e) => handleChangeInput("apkUrl", e.target.value)}
              className="w-full px-6 py-4 bg-crust border-none rounded-2xl font-bold outline-none focus:ring-2 ring-brand-500/20"
            />
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-8 py-4 font-bold text-sm pop-btn bg-brand-500 text-ink-fixed rounded-full"
        >
          <Save size={18} /> Simpan Perubahan
        </button>
      </div>
    </form>
  );
};

export default TabUmum;
