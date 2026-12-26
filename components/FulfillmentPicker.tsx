"use client";

import { useId } from "react";
import { Bike, Store } from "lucide-react";
import {
  FULFILLMENT_HINT,
  FULFILLMENT_LABEL,
  pickFulfillment,
  type Fulfillment,
} from "@/lib/fulfillment";
import type { CartTokoOptions } from "@/types/cart";

export type ReceiveState = { method: Fulfillment | null; address: string };

export const EMPTY_RECEIVE: ReceiveState = { method: null, address: "" };

// Alamat antar cukup panjang untuk dibaca penjual, dan tidak berupa tulisan sembarang
export const MIN_ADDRESS_LENGTH = 10;
export const MAX_ADDRESS_LENGTH = 200;

const ICONS: Record<Fulfillment, React.ReactNode> = {
  PICKUP: <Store size={18} />,
  DELIVERY: <Bike size={18} />,
};

type FulfillmentPickerProps = {
  options: CartTokoOptions;
  value: ReceiveState;
  onChange: (next: ReceiveState) => void;
  // tampilkan pesan "wajib diisi" setelah pembeli mencoba memesan
  showErrors: boolean;
};

// Pilihan cara terima barang untuk satu toko di keranjang. Toko yang hanya
// melayani satu cara tidak menampilkan pilihan, hanya penjelasannya.
const FulfillmentPicker = ({
  options,
  value,
  onChange,
  showErrors,
}: FulfillmentPickerProps) => {
  const groupId = useId();
  const method = pickFulfillment(options.fulfillment, value.method);
  const single = options.fulfillment.length === 1;
  const missingMethod = showErrors && !method;
  const addressTooShort =
    method === "DELIVERY" && value.address.trim().length < MIN_ADDRESS_LENGTH;

  return (
    <fieldset className="space-y-3 border-t-[1.5px] border-ink/15 px-5 py-4">
      <legend className="sr-only">Cara terima barang</legend>
      <p className="text-sm font-bold">Cara terima barang</p>

      <div className="grid gap-2 sm:grid-cols-2">
        {options.fulfillment.map((item) => {
          const selected = method === item;

          return (
            <label
              key={item}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] p-3 transition-colors focus-within:ring-2 focus-within:ring-brand-500/40 ${
                selected
                  ? "border-ink bg-brand-100"
                  : "border-ink/25 bg-background hover:bg-crust"
              }`}
            >
              <input
                type="radio"
                name={`${groupId}-receive`}
                value={item}
                checked={selected}
                disabled={single}
                onChange={() => onChange({ ...value, method: item })}
                className="mt-1 size-4 accent-brand-600"
              />
              <span className="space-y-0.5">
                <span className="flex items-center gap-2 text-sm font-bold">
                  {ICONS[item]} {FULFILLMENT_LABEL[item]}
                </span>
                <span className="block text-xs font-medium text-muted-foreground">
                  {FULFILLMENT_HINT[item]}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {missingMethod && (
        <p role="alert" className="text-xs font-bold text-cabai-600">
          Pilih cara terima barang dulu.
        </p>
      )}

      {method === "DELIVERY" && (
        <div className="space-y-2">
          {options.deliveryNote && (
            <p className="rounded-xl bg-crust px-3 py-2 text-xs font-semibold">
              Dari penjual: {options.deliveryNote}
            </p>
          )}
          <label className="block text-sm font-semibold">
            Alamat pengantaran
            <textarea
              rows={2}
              maxLength={MAX_ADDRESS_LENGTH}
              autoComplete="street-address"
              value={value.address}
              onChange={(e) => onChange({ ...value, address: e.target.value })}
              placeholder="Nama jalan atau dusun, RT/RW, patokan"
              aria-invalid={showErrors && addressTooShort}
              className="mt-1 w-full resize-none rounded-xl border-[1.5px] border-ink bg-background px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </label>
          {showErrors && addressTooShort && (
            <p role="alert" className="text-xs font-bold text-cabai-600">
              Isi alamat pengantaran dengan lengkap (minimal {MIN_ADDRESS_LENGTH}{" "}
              huruf).
            </p>
          )}
          <p className="text-xs font-medium text-muted-foreground">
            Alamat hanya ikut dikirim di pesan WhatsApp ke penjual, tidak
            disimpan di situs.
          </p>
        </div>
      )}
    </fieldset>
  );
};

export default FulfillmentPicker;
