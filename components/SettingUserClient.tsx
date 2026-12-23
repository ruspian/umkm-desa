"use client";

import { Users } from "@/types/user";
import { Globe, MapIcon, Shield } from "lucide-react";
import { useState } from "react";
import TabUmumUser from "./TabUmumUser";
import TabAlamatUser from "./TabAlamatUser";
import TabKeamananUser from "./TabKeamananUser";
import { SettingsTabs } from "@/components/SettingsTabs";

const SettingUserClient = ({ user }: { user: Users }) => {
  const [activeTab, setActiveTab] = useState("Umum");

  
  const menuItems = [
    { label: "Umum", icon: <Globe size={20} /> },
    { label: "Alamat", icon: <MapIcon size={20} /> },
    { label: "Keamanan", icon: <Shield size={20} /> },
  ];
  return (
    <div className="p-4 md:p-10 max-w-400 mx-auto space-y-10 ">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-ink/15 pb-8">
        <div>
          <h1 data-reveal className="font-display text-4xl font-extrabold tracking-tight">
            Pengaturan akun
          </h1>
          <p className="mt-1 text-muted-foreground">
            Atur profil, alamat dan keamanan akunmu.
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
         
          {activeTab === "Umum" && <TabUmumUser userSetting={user} />}

          {activeTab === "Alamat" && (
            <TabAlamatUser
              data={{
                alamat: user?.alamat as string,
                whatsapp: user?.whatsapp as string,
                id: user?.id as string,
              }}
            />
          )}

          {activeTab === "Keamanan" && <TabKeamananUser />}
        </div>
      </div>
    </div>
  );
};

export default SettingUserClient;
