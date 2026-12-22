import { getWebConfig } from "@/lib/config";
import { Settings } from "lucide-react";
import { redirect } from "next/navigation";

export default async function MaintenancePage() {
  const { isMaintenance } = await getWebConfig();

  if (!isMaintenance) {
    redirect("/");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Ikon Animasi */}
        <div className="relative flex justify-center">
          <div className="absolute inset-0 bg-brand-200 blur-3xl rounded-full scale-150 animate-pulse" />
          <div className="relative bg-brand-600 p-6 rounded-3xl shadow-2xl">
            <Settings className="text-white w-12 h-12 animate-spin-slow" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 data-reveal className="font-display text-4xl md:text-5xl font-bold text-gray-900">
            Web Sedang Maintenance!
          </h1>
          <p className="text-gray-500 font-medium leading-relaxed">
            Sabar ya, kami sedang melakukan pemeliharaan sistem.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full border border-gray-200">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
          <span className="text-xs font-bold text-gray-600">
            Maintenance Sedang Berjalan
          </span>
        </div>
      </div>
    </div>
  );
}
