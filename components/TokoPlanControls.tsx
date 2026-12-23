"use client";

import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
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
  const [unlimitedOpen, setUnlimitedOpen] = useState(false);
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

  const statusTone = expired
    ? "bg-red-50 text-red-700"
    : left !== null && left <= 7
      ? "bg-amber-50 text-amber-700"
      : "bg-emerald-50 text-emerald-700";
  const statusText = !activeUntil
    ? "Tanpa batas waktu"
    : expired
      ? "Sudah habis"
      : `Sisa ${left} hari`;

  const usedPercent =
    effectiveLimit === null || effectiveLimit <= 0
      ? 0
      : Math.min(100, Math.round((productCount / effectiveLimit) * 100));
  const full = effectiveLimit !== null && productCount >= effectiveLimit;

  const fieldClass =
    "h-10 rounded-xl bg-crust px-3 text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50";
  const smallButton =
    "h-10 shrink-0 rounded-xl px-3 text-sm font-bold disabled:opacity-50";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Masa aktif */}
      <div className="space-y-3 rounded-2xl border-[1.5px] border-ink/15 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-foreground">Masa aktif</p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusTone}`}
          >
            {statusText}
          </span>
        </div>
        {activeUntil && (
          <p className="text-xs font-medium text-muted-foreground">
            {expired ? "Berakhir" : "Sampai"}{" "}
            {formatDateDisplay(activeUntil.toISOString())}
          </p>
        )}
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            disabled={isPending}
            aria-label="Durasi perpanjangan"
            className={`${fieldClass} w-28`}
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
            className={`${smallButton} flex-1 bg-brand-600 text-white hover:bg-brand-700`}
          >
            Perpanjang
          </button>
        </div>
        {activeUntil && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => setUnlimitedOpen(true)}
            className="text-xs font-bold text-muted-foreground underline-offset-2 hover:text-brand-600 hover:underline disabled:opacity-50"
          >
            Jadikan tanpa batas waktu
          </button>
        )}
      </div>

      {/* Kuota produk */}
      <div className="space-y-3 rounded-2xl border-[1.5px] border-ink/15 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-foreground">Kuota produk</p>
          <span
            className={`text-xs font-bold ${full ? "text-red-600" : "text-muted-foreground"}`}
          >
            {productCount}
            {effectiveLimit === null ? " produk" : ` / ${effectiveLimit}`}
          </span>
        </div>
        {effectiveLimit !== null && (
          <div
            className="h-1.5 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-valuenow={usedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Pemakaian kuota produk"
          >
            <div
              className={`h-full rounded-full ${full ? "bg-red-500" : "bg-brand-500"}`}
              style={{ width: `${usedPercent}%` }}
            />
          </div>
        )}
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
            className={`${fieldClass} w-28 min-w-0 flex-1`}
          />
          <button
            type="button"
            disabled={isPending}
            onClick={handleLimit}
            className={`${smallButton} bg-gray-100 text-gray-700 hover:bg-gray-200`}
          >
            Atur kuota
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={unlimitedOpen}
        title="Tanpa batas waktu?"
        description="Toko ini akan aktif terus dan tidak pernah kedaluwarsa. Kamu bisa memberi batas waktu lagi lewat tombol Perpanjang."
        confirmLabel="Ya, tanpa batas"
        loading={isPending}
        onConfirm={() => {
          run(() => SetTokoUnlimited(tokoId));
          setUnlimitedOpen(false);
        }}
        onCancel={() => setUnlimitedOpen(false)}
      />
    </div>
  );
};

export default TokoPlanControls;
