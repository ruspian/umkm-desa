"use client";

import { useState } from "react";
import { Globe, Shield, User as UserIcon } from "lucide-react";
import TabUmum from "@/components/TabUmum";
import TabProfilAdmin from "@/components/TabProfilAdmin";
import TabKeamanan from "@/components/TabKeamanan";
import { ConfigurationTypeProps, UmumType } from "@/types/web.config";
import { SettingsTabs } from "@/components/SettingsTabs";
import { useSite } from "@/providers/siteProvider";

export default function ConfigurationClient({
  webConfig,
  profilAdmin,
}: ConfigurationTypeProps) {
  const { siteName } = useSite();
  const [activeTab, setActiveTab] = useState("Umum");

  const menuItems = [
    { label: "Umum", icon: <Globe size={20} /> },
    { label: "Profil Admin", icon: <UserIcon size={20} /> },
    { label: "Keamanan", icon: <Shield size={20} /> },
  ];

  return (
    <div className="p-4 md:p-10 max-w-400 mx-auto space-y-10 ">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-ink/15 pb-8">
        <div>
          <h1 data-reveal className="font-display text-4xl font-extrabold tracking-tight">
            Konfigurasi sistem
          </h1>
          <p className="mt-1 text-muted-foreground">
            Atur pengaturan situs {siteName}.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12">
        <SettingsTabs
          tabs={menuItems}
          active={activeTab}
          onChange={setActiveTab}
        />

        <div className="lg:col-span-3 min-h-150">
          {activeTab === "Umum" && (
            <TabUmum webConfig={webConfig as UmumType} />
          )}

          {activeTab === "Profil Admin" && (
            <TabProfilAdmin profilAdmin={profilAdmin} />
          )}

          {activeTab === "Keamanan" && <TabKeamanan />}
        </div>
      </div>
    </div>
  );
}
