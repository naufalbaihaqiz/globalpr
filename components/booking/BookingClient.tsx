"use client";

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
        <p className="border-t border-border pt-4 text-sm text-muted">Pratinjau dengan data contoh, bukan stok aktual.</p>
      ) : null}

      {adjustmentNotices.length > 0 ? (
        <div
          role="status"
          className="border-l border-foreground pl-4 text-sm text-foreground"
        >
          <p className="text-sm font-semibold">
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
        <div className="border-y border-border py-10 sm:py-16">
          <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Belum ada barang yang dipilih
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted">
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
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Daftar barang terpilih */}
          <div className="min-w-0 border-t border-foreground lg:col-span-7">
            <div className="flex items-center justify-between gap-3 py-2">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Barang Terpilih ({selectedEntries.length})
              </h2>
              <button
                type="button"
                onClick={clearItems}
                className="min-h-11 px-2 text-sm text-muted underline underline-offset-4 hover:text-foreground"
              >
                Kosongkan semua
              </button>
            </div>

            <ul className="divide-y divide-border border-y border-border">
              {selectedEntries.map(({ item, quantity }) => {
                const dailySubtotal = item.price_per_day * quantity;

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <EquipmentPhoto item={item} sample={isPreviewData} compact />

                      <div className="min-w-0">
                        <p className="font-heading text-base font-bold text-foreground">
                          {item.name}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          {formatRupiah(item.price_per_day)}/hari per unit ·
                          Stok: {item.stock} unit
                        </p>
                        <p className="mt-1 text-sm font-medium text-foreground">
                          Subtotal harian: {formatRupiah(dailySubtotal)}/hari
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div
                        className="inline-flex items-center border border-foreground"
                        aria-label={`Ubah jumlah ${item.name}`}
                      >
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id, item.stock)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="flex size-11 items-center justify-center text-sm font-medium text-foreground hover:bg-foreground hover:text-background"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-medium text-foreground">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(item.id, item.stock)}
                          disabled={quantity >= item.stock}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="flex size-11 items-center justify-center text-sm font-medium text-foreground enabled:hover:bg-foreground enabled:hover:text-background disabled:cursor-not-allowed disabled:text-muted"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="min-h-11 px-2 text-sm text-muted underline underline-offset-4 hover:text-foreground"
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-5">
              <LinkButton href="/katalog" variant="secondary">
                + Tambah Barang Lain
              </LinkButton>
            </div>
          </div>

          {/* Tanggal & Estimasi Harga */}
          <div className="min-w-0 space-y-6 border-t border-foreground pt-5 lg:col-span-5">
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground">
                Tanggal Sewa
              </h2>
              <p className="mt-1 text-sm text-muted">
                Dihitung inklusif (zona waktu WIB / Asia/Jakarta). Tanggal sama
                dihitung 1 hari.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="booking-start-date"
                    className="block text-sm font-medium"
                  >
                    Tanggal Mulai
                  </label>
                  <input
                    id="booking-start-date"
                    type="date"
                    min={todayJakarta}
                    value={effectiveStartDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full min-w-0 border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:border-foreground"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="booking-end-date"
                    className="block text-sm font-medium"
                  >
                    Tanggal Selesai
                  </label>
                  <input
                    id="booking-end-date"
                    type="date"
                    min={effectiveStartDate}
                    value={effectiveEndDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full min-w-0 border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:border-foreground"
                  />
                </div>
              </div>

              {dateError ? (
                <p role="alert" className="mt-3 border-l border-foreground pl-3 text-sm text-foreground">
                  {dateError}
                </p>
              ) : null}
            </div>

            <div className="space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex items-center justify-between text-muted">
                <span>Durasi sewa</span>
                <span className="font-semibold text-foreground">
                  {estimate.totalDays} hari
                </span>
              </div>

              <div className="flex items-center justify-between text-muted">
                <span>Total tarif per hari</span>
                <span className="font-semibold text-foreground">
                  {formatRupiah(estimate.dailyTotal)}/hari
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-4">
                <div>
                  <p className="font-heading text-base font-bold text-foreground">
                    Estimasi Total
                  </p>
                </div>
                <p className="break-all font-heading text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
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
                  className="inline-flex min-h-12 w-full items-center justify-center border border-foreground bg-foreground px-5 py-3 text-sm font-medium text-background hover:bg-muted"
                >
                  Pesan via WhatsApp
                </a>

                <details className="border-b border-border text-sm text-muted">
                  <summary className="min-h-11 cursor-pointer py-3 font-semibold text-foreground">
                    Pratinjau pesan WhatsApp
                  </summary>
                  <pre className="whitespace-pre-wrap break-words pb-4 font-sans text-sm leading-relaxed text-muted">
                    {whatsAppMessage}
                  </pre>
                </details>
              </div>
            ) : (
              <Button variant="primary" disabled className="min-h-12 w-full">
                Pesan via WhatsApp
              </Button>
            )}

            <p className="text-sm leading-relaxed text-muted">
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
