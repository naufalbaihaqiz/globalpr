"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useBooking } from "@/components/booking/BookingProvider";
import { Button, LinkButton } from "@/components/ui/Button";
import { formatRupiah, SITE_CONFIG } from "@/lib/config";
import { formatIndonesianDate } from "@/lib/date-format";
import {
  calculateInclusiveDays,
  calculatePriceEstimate,
  clampQuantityToStock,
  getTodayJakartaIso,
  validateBookingDates,
} from "@/lib/pricing";
import { getItemImagePublicUrl } from "@/lib/supabase/storage";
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
  const savedDays = estimate.totalDays - estimate.billableDays;

  return (
    <div className="space-y-8">
      {isPreviewData ? (
        <div className="border border-[#E5E5E5] p-4 text-xs leading-relaxed text-[#555555]">
          <span className="font-medium text-[#111111]">Mode pratinjau:</span>{" "}
          Data barang menggunakan contoh sementara karena variabel Supabase
          belum diatur. Nomor WA tujuan saat ini:{" "}
          <span className="font-medium text-[#111111]">
            {SITE_CONFIG.whatsappNumber}
          </span>
          .
        </div>
      ) : null}

      {adjustmentNotices.length > 0 ? (
        <div
          role="status"
          className="border border-[#111111] bg-[#FFFFFF] p-4 text-sm text-[#111111]"
        >
          <p className="font-heading text-xs font-semibold uppercase tracking-wider">
            Penyesuaian Pilihan Otomatis
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#555555]">
            {adjustmentNotices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {selectedEntries.length === 0 ? (
        <div className="border border-[#E5E5E5] px-6 py-14 text-center">
          <h2 className="font-heading text-lg font-semibold text-[#111111]">
            Belum ada barang yang dipilih
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#555555]">
            Pilih kamera, lensa, atau perlengkapan lainnya di halaman katalog
            untuk menghitung estimasi harga sewa.
          </p>
          <div className="mt-6">
            <LinkButton href="/katalog" variant="primary">
              Pilih Barang di Katalog
            </LinkButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Daftar barang terpilih */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E5] pb-3">
              <h2 className="font-heading text-base font-semibold text-[#111111]">
                Barang Terpilih ({selectedEntries.length})
              </h2>
              <button
                type="button"
                onClick={clearItems}
                className="text-xs text-[#555555] underline underline-offset-4 hover:text-[#111111]"
              >
                Kosongkan semua
              </button>
            </div>

            <ul className="divide-y divide-[#E5E5E5] border border-[#E5E5E5]">
              {selectedEntries.map(({ item, quantity }) => {
                const imageUrl = getItemImagePublicUrl(item.image_path);
                const dailySubtotal = item.price_per_day * quantity;

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#FFFFFF]">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={item.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-[#555555]">
                            Tanpa foto
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-heading text-sm font-semibold text-[#111111]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-[#555555]">
                          {formatRupiah(item.price_per_day)}/hari per unit ·
                          Stok: {item.stock} unit
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#111111]">
                          Subtotal harian: {formatRupiah(dailySubtotal)}/hari
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div
                        className="inline-flex items-center border border-[#111111]"
                        aria-label={`Ubah jumlah ${item.name}`}
                      >
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id, item.stock)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center text-sm font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-medium text-[#111111]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(item.id, item.stock)}
                          disabled={quantity >= item.stock}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center text-sm font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-[#555555] underline underline-offset-4 hover:text-[#111111]"
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div>
              <LinkButton href="/katalog" variant="secondary">
                + Tambah Barang Lain
              </LinkButton>
            </div>
          </div>

          {/* Tanggal & Estimasi Harga */}
          <div className="space-y-6 border border-[#E5E5E5] p-6 lg:col-span-5">
            <div>
              <h2 className="font-heading text-base font-semibold text-[#111111]">
                Tanggal Sewa
              </h2>
              <p className="mt-1 text-xs text-[#555555]">
                Dihitung inklusif (zona waktu WIB / Asia/Jakarta). Tanggal sama
                dihitung 1 hari.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-start-date"
                    className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                  >
                    Tanggal Mulai
                  </label>
                  <input
                    id="booking-start-date"
                    type="date"
                    min={todayJakarta}
                    value={effectiveStartDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-end-date"
                    className="block text-xs font-medium uppercase tracking-wider text-[#555555]"
                  >
                    Tanggal Selesai
                  </label>
                  <input
                    id="booking-end-date"
                    type="date"
                    min={effectiveStartDate}
                    value={effectiveEndDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="mt-1.5 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              {dateError ? (
                <p className="mt-3 border border-[#111111] px-3 py-2 text-xs text-[#111111]">
                  {dateError}
                </p>
              ) : null}
            </div>

            <div className="space-y-3 border-t border-[#E5E5E5] pt-5 text-sm">
              <div className="flex items-center justify-between text-[#555555]">
                <span>Durasi sewa</span>
                <span className="font-medium text-[#111111]">
                  {estimate.totalDays} hari
                </span>
              </div>

              <div className="flex items-center justify-between text-[#555555]">
                <span>Hari dibayar (promo 3 bayar 2)</span>
                <span className="font-medium text-[#111111]">
                  {estimate.billableDays} hari
                  {savedDays > 0 ? ` (hemat ${savedDays} hari)` : ""}
                </span>
              </div>

              <div className="flex items-center justify-between text-[#555555]">
                <span>Total tarif per hari</span>
                <span className="font-medium text-[#111111]">
                  {formatRupiah(estimate.dailyTotal)}/hari
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-[#E5E5E5] pt-4">
                <div>
                  <p className="font-heading text-sm font-semibold text-[#111111]">
                    Estimasi Total
                  </p>
                  <p className="text-[11px] text-[#555555]">
                    Harga estimasi dalam Rupiah
                  </p>
                </div>
                <p className="font-heading text-2xl font-semibold text-[#111111]">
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
                  className="inline-flex w-full items-center justify-center border border-[#111111] bg-[#111111] px-5 py-3.5 text-sm font-medium text-[#FFFFFF] transition-opacity hover:opacity-90"
                >
                  Pesan via WhatsApp
                </a>

                <details className="border border-[#E5E5E5] p-3 text-xs text-[#555555]">
                  <summary className="cursor-pointer font-medium text-[#111111]">
                    Pratinjau pesan WhatsApp
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#555555]">
                    {whatsAppMessage}
                  </pre>
                </details>
              </div>
            ) : (
              <Button variant="primary" disabled className="w-full">
                Pesan via WhatsApp
              </Button>
            )}

            <p className="text-xs leading-relaxed text-[#555555]">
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
