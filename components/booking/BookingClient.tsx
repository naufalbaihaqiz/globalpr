"use client";

import { Calendar, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useBooking } from "@/components/booking/BookingProvider";
import { EquipmentPhoto } from "@/components/catalog/EquipmentPhoto";
import { Button, LinkButton } from "@/components/ui/Button";
import { formatRupiah } from "@/lib/config";
import { formatIndonesianDate } from "@/lib/date-format";
import {
  calculateInclusiveDays,
  calculatePriceEstimate,
  clampQuantityToStock,
  getTodayJakartaIso,
  validateBookingDates,
} from "@/lib/pricing";
import type { Item } from "@/lib/types";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface BookingClientProps {
  items: Item[];
  isPreviewData: boolean;
}

export function BookingClient({ items, isPreviewData }: BookingClientProps) {
  const {
    quantities,
    startDate,
    endDate,
    incrementItem,
    decrementItem,
    removeItem,
    clearItems,
    setStartDate,
    setEndDate,
    reconcileWithCatalog,
  } = useBooking();

  const [adjustmentNotices, setAdjustmentNotices] = useState<string[]>([]);

  useEffect(() => {
    const notices = reconcileWithCatalog(items);
    if (notices.length > 0) {
      queueMicrotask(() => {
        setAdjustmentNotices(notices);
      });
    }
  }, [items, reconcileWithCatalog]);

  const todayJakarta = useMemo(() => getTodayJakartaIso(), []);

  const effectiveStartDate =
    startDate && startDate >= todayJakarta ? startDate : todayJakarta;
  const effectiveEndDate =
    endDate && endDate >= effectiveStartDate ? endDate : effectiveStartDate;

  const selectedEntries = useMemo(() => {
    const itemMap = new Map(items.map((item) => [item.id, item]));
    const rows: Array<{ item: Item; quantity: number }> = [];

    for (const [itemId, rawQty] of Object.entries(quantities)) {
      const item = itemMap.get(itemId);
      if (!item || !item.is_active) {
        continue;
      }

      const quantity = clampQuantityToStock(rawQty, item.stock);
      if (quantity > 0) {
        rows.push({ item, quantity });
      }
    }

    return rows;
  }, [items, quantities]);

  const dateError = validateBookingDates(
    effectiveStartDate,
    effectiveEndDate,
    todayJakarta,
  );

  const totalDays =
    dateError === null
      ? calculateInclusiveDays(effectiveStartDate, effectiveEndDate)
      : 0;

  const estimate = useMemo(
    () =>
      calculatePriceEstimate(
        selectedEntries.map(({ item, quantity }) => ({
          price_per_day: item.price_per_day,
          quantity,
        })),
        totalDays,
      ),
    [selectedEntries, totalDays],
  );

  const canSendWhatsApp =
    selectedEntries.length > 0 && dateError === null && estimate.totalDays > 0;

  const whatsAppMessage = useMemo(() => {
    if (!canSendWhatsApp) {
      return "";
    }

    return buildWhatsAppMessage({
      items: selectedEntries.map(({ item, quantity }) => ({
        name: item.name,
        price_per_day: item.price_per_day,
        quantity,
      })),
      startDateLabel: formatIndonesianDate(effectiveStartDate),
      endDateLabel: formatIndonesianDate(effectiveEndDate),
      totalDays: estimate.totalDays,
    });
  }, [
    canSendWhatsApp,
    selectedEntries,
    effectiveStartDate,
    effectiveEndDate,
    estimate.totalDays,
  ]);

  const whatsAppUrl = canSendWhatsApp ? buildWhatsAppUrl(whatsAppMessage) : "#";

  return (
    <div className="space-y-8">
      {isPreviewData ? (
        <div className="rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-foreground">
          <span className="font-semibold text-accent">Mode pratinjau:</span>{" "}
          Data barang menggunakan contoh sementara karena variabel Supabase
          belum diatur.
        </div>
      ) : null}

      {adjustmentNotices.length > 0 ? (
        <div
          role="status"
          className="rounded-xl border border-accent-border bg-accent-soft p-4 text-sm text-foreground"
        >
          <p className="font-heading text-xs font-semibold uppercase tracking-widest text-accent">
            Penyesuaian Pilihan Otomatis
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {adjustmentNotices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {selectedEntries.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center shadow-xs">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Belum ada barang yang dipilih
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Pilih kamera, lensa, atau perlengkapan lainnya di halaman katalog
            untuk menghitung estimasi harga sewa.
          </p>
          <div className="mt-6">
            <LinkButton href="/katalog" variant="primary" className="min-h-12">
              Pilih Barang di Katalog
            </LinkButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Daftar barang terpilih */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Barang Terpilih ({selectedEntries.length})
              </h2>
              <button
                type="button"
                onClick={clearItems}
                className="inline-flex min-h-10 items-center gap-1.5 px-2 text-sm font-medium text-danger hover:underline"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                <span>Kosongkan semua</span>
              </button>
            </div>

            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
              {selectedEntries.map(({ item, quantity }) => {
                const dailySubtotal = item.price_per_day * quantity;

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex items-start gap-4">
                      <EquipmentPhoto
                        item={item}
                        sample={isPreviewData}
                        compact
                      />

                      <div className="min-w-0">
                        <p className="font-heading text-base font-bold text-foreground">
                          {item.name}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          {formatRupiah(item.price_per_day)}/hari per unit ·
                          Stok: {item.stock} unit
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                          Subtotal harian: {formatRupiah(dailySubtotal)}/hari
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div
                        className="inline-flex items-center rounded-xl border border-accent bg-accent-soft"
                        aria-label={`Ubah jumlah ${item.name}`}
                      >
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id, item.stock)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="flex size-10 items-center justify-center rounded-l-xl text-accent transition-colors hover:bg-accent hover:text-white"
                        >
                          <Minus aria-hidden="true" className="size-4" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold tabular-nums text-foreground">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(item.id, item.stock)}
                          disabled={quantity >= item.stock}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="flex size-10 items-center justify-center rounded-r-xl text-accent transition-colors enabled:hover:bg-accent enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex min-h-10 items-center gap-1 px-2 text-sm text-muted hover:text-danger hover:underline"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div>
              <LinkButton href="/katalog" variant="secondary">
                <Plus aria-hidden="true" className="size-4 shrink-0" />
                <span>Tambah Barang Lain</span>
              </LinkButton>
            </div>
          </div>

          {/* Tanggal & Estimasi Harga */}
          <div className="space-y-6 rounded-xl border border-border/80 bg-surface p-6 shadow-xs lg:col-span-5">
            <div>
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-slate-950">
                <Calendar
                  aria-hidden="true"
                  className="size-5 shrink-0 text-slate-800"
                />
                <span>Tanggal Sewa</span>
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Dihitung inklusif (zona waktu WIB / Asia/Jakarta). Tanggal sama
                dihitung 1 hari.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-start-date"
                    className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                  >
                    Tanggal Mulai
                  </label>
                  <input
                    id="booking-start-date"
                    type="date"
                    min={todayJakarta}
                    value={effectiveStartDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-slate-950 tabular-nums focus:border-slate-800 focus:bg-surface focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-end-date"
                    className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                  >
                    Tanggal Selesai
                  </label>
                  <input
                    id="booking-end-date"
                    type="date"
                    min={effectiveStartDate}
                    value={effectiveEndDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-slate-950 tabular-nums focus:border-slate-800 focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              {dateError ? (
                <p className="mt-3 rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                  {dateError}
                </p>
              ) : null}
            </div>

            <div className="space-y-3 border-t border-border/80 pt-5 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Durasi sewa</span>
                <span className="font-semibold text-slate-950 tabular-nums">
                  {estimate.totalDays} hari
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>Total tarif per hari</span>
                <span className="font-semibold text-slate-950 tabular-nums">
                  {formatRupiah(estimate.dailyTotal)}/hari
                </span>
              </div>

              <div className="flex items-baseline justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-white">
                <div>
                  <p className="font-heading text-sm font-bold text-white">
                    Estimasi Total
                  </p>
                  <p className="text-xs text-slate-400">
                    Harga estimasi dalam Rupiah
                  </p>
                </div>
                <p className="font-heading text-2xl font-bold tabular-nums text-white">
                  {formatRupiah(estimate.estimatedTotal)}
                </p>
              </div>
            </div>

            {canSendWhatsApp ? (
              <div className="space-y-3">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-success px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-success-hover"
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span>Pesan via WhatsApp</span>
                </a>

                <details className="rounded-lg border border-border bg-background p-3.5 text-xs text-slate-600">
                  <summary className="cursor-pointer font-semibold text-slate-950">
                    Pratinjau pesan WhatsApp
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-600">
                    {whatsAppMessage}
                  </pre>
                </details>
              </div>
            ) : (
              <Button variant="whatsapp" disabled className="min-h-12 w-full">
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                <span>Pesan via WhatsApp</span>
              </Button>
            )}

            <p className="text-xs leading-relaxed text-slate-600">
              Stok adalah jumlah unit yang dimiliki toko, bukan sisa per
              tanggal. Ketersediaan tanggal, syarat sewa, jam ambil di toko, dan
              pembayaran akan dikonfirmasi admin di chat WhatsApp.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
