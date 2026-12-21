"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ExtendTokoPeriod,
  SetTokoProductLimit,
  SetTokoUnlimited,
} from "@/lib/action";
import { formatDateDisplay } from "@/lib/formatDate";
import { daysLeft } from "@/lib/toko-status";
import { EXTEND_DAY_OPTIONS } from "@/lib/zod";

type TokoPlanControlsProps = {
  tokoId: string;
  activeUntil: Date | null;
  productLimit: number | null;
  productCount: number;
  // batas bawaan dari konfigurasi, null = tanpa batas
  defaultLimit: number | null;
};

// Atur masa aktif dan kuota produk satu toko (khusus admin)
const TokoPlanControls = ({
  tokoId,
  activeUntil,
  productLimit,
  productCount,
  defaultLimit,
}: TokoPlanControlsProps) => {
  const [days, setDays] = useState<number>(EXTEND_DAY_OPTIONS[0]);
  const [limitInput, setLimitInput] = useState(
    productLimit === null ? "" : String(productLimit),
  );
  const [isPending, startTransition] = useTransition();

  const left = daysLeft(activeUntil);
  const expired = left !== null && left <= 0;
  const effectiveLimit = productLimit ?? defaultLimit;

  const run = (action: () => Promise<{ success: boolean; message: string }>) =>
    startTransition(async () => {
      const res = await action();
      if (res.success) toast.success(res.message);
      else toast.error(res.message);
    });

  const handleLimit = () => {
    const trimmed = limitInput.trim();
    const value = trimmed === "" ? null : Number(trimmed);

    if (value !== null && !Number.isFinite(value)) {
      toast.error("Batas produk harus berupa angka.");
      return;
    }

    run(() => SetTokoProductLimit(tokoId, value));
  };

  return (
    <div className="space-y-3 min-w-64">
      <p
        className={`text-sm font-black ${expired ? "text-red-600" : left !== null && left <= 7 ? "text-amber-600" : "text-gray-700 dark:text-gray-200"}`}
      >
        {activeUntil
          ? expired
            ? `Habis sejak ${formatDateDisplay(activeUntil.toISOString())}`
            : `Aktif sampai ${formatDateDisplay(activeUntil.toISOString())} (${left} hari)`
          : "Tanpa batas waktu"}
      </p>

      <div className="flex flex-wrap gap-2">
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          disabled={isPending}
          aria-label="Durasi perpanjangan"
          className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm font-bold outline-none"
        >
          {EXTEND_DAY_OPTIONS.map((d) => (
            <option key={d} value={d}>
              +{d} hari
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={isPending}
          onClick={() => run(() => ExtendTokoPeriod(tokoId, days))}
          className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-black disabled:opacity-50"
        >
          Perpanjang
        </button>
        {activeUntil && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (window.confirm("Jadikan toko ini tanpa batas waktu?")) {
                run(() => SetTokoUnlimited(tokoId));
              }
            }}
            className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm font-bold disabled:opacity-50"
          >
            Tanpa batas
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          inputMode="numeric"
          value={limitInput}
          onChange={(e) => setLimitInput(e.target.value)}
          disabled={isPending}
          placeholder={`Bawaan (${defaultLimit ?? "tanpa batas"})`}
          aria-label="Batas produk toko"
          className="w-36 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm font-bold outline-none"
        />
        <button
          type="button"
          disabled={isPending}
          onClick={handleLimit}
          className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm font-bold disabled:opacity-50"
        >
          Atur kuota
        </button>
      </div>

      <p className="text-xs text-gray-400 font-medium">
        Produk: {productCount}
        {effectiveLimit === null ? " (tanpa batas)" : ` / ${effectiveLimit}`}
      </p>
    </div>
  );
};

export default TokoPlanControls;
