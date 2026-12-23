import type { ReactNode } from "react";

type SettingsTab = { label: string; icon: ReactNode };

type SettingsTabsProps = {
  tabs: SettingsTab[];
  active: string;
  onChange: (label: string) => void;
};

// Menu tab pengaturan: deret yang bisa digeser di HP, daftar vertikal di layar lebar
export const SettingsTabs = ({ tabs, active, onChange }: SettingsTabsProps) => (
  <nav
    role="tablist"
    aria-label="Menu pengaturan"
    className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
  >
    {tabs.map((tab) => {
      const isActive = active === tab.label;
      return (
        <button
          key={tab.label}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(tab.label)}
          className={`flex shrink-0 items-center gap-3 rounded-full border-[1.5px] px-5 py-3 text-sm font-bold transition-colors ${
            isActive
              ? "pop-btn border-ink bg-brand-500 text-ink-fixed"
              : "border-transparent text-muted-foreground hover:bg-crust hover:text-foreground"
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      );
    })}
  </nav>
);
