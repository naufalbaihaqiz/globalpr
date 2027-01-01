"use client";

import {
  Calendar,
  Clock,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  Tag,
  Trash2,
  User,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useBooking } from "@/components/booking/BookingProvider";
import { EquipmentPhoto } from "@/components/catalog/EquipmentPhoto";
import { Button, LinkButton } from "@/components/ui/Button";
import { formatRupiah } from "@/lib/config";
import { formatIndonesianDate } from "@/lib/date-format";
import {
  MAX_RENTAL_DAYS,
  OPERATING_TIME_SLOTS,
  addDaysToIsoDate,
  calculateInclusiveDays,
  calculatePriceEstimate,
  clampQuantityToStock,
  getTodayJakartaIso,
  validateBookingDates,
  validateBookingTimes,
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
    fullName,
    pickupTime,
    returnTime,
    purpose,
    incrementItem,
    decrementItem,
    removeItem,
    clearItems,
    setStartDate,
    setEndDate,
    setFullName,
    setPickupTime,
    setReturnTime,
    setPurpose,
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
  const maxEndDate = useMemo(
    () => addDaysToIsoDate(effectiveStartDate, MAX_RENTAL_DAYS - 1),
    [effectiveStartDate],
  );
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

  const timeError = validateBookingTimes(
    effectiveStartDate,
    effectiveEndDate,
    pickupTime,
    returnTime,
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

  const trimmedName = fullName.trim();
  const trimmedPurpose = purpose.trim();

  const missingFieldHint = useMemo(() => {
    const missing: string[] = [];
    if (!trimmedName) missing.push("Nama Lengkap");
    if (!trimmedPurpose) missing.push("Keperluan sewa");
    if (missing.length === 0) return null;
    return `Lengkapi ${missing.join(" dan ")} untuk mengirim Form Sewa ke admin.`;
  }, [trimmedName, trimmedPurpose]);

  const canSendWhatsApp =
    selectedEntries.length > 0 &&
    dateError === null &&
    timeError === null &&
    estimate.totalDays > 0 &&
    trimmedName.length > 0 &&
    trimmedPurpose.length > 0;

  const whatsAppMessage = useMemo(() => {
    if (!canSendWhatsApp) {
      return "";
    }

    return buildWhatsAppMessage({
      fullName: trimmedName,
      items: selectedEntries.map(({ item, quantity }) => ({
        name: item.name,
        price_per_day: item.price_per_day,
        quantity,
      })),
      startDateLabel: formatIndonesianDate(effectiveStartDate),
      pickupTime,
      endDateLabel: formatIndonesianDate(effectiveEndDate),
      returnTime,
      purpose: trimmedPurpose,
      totalDays: estimate.totalDays,
    });
  }, [
    canSendWhatsApp,
    trimmedName,
    selectedEntries,
    effectiveStartDate,
    pickupTime,
    effectiveEndDate,
    returnTime,
    trimmedPurpose,
    estimate.totalDays,
  ]);

  const whatsAppUrl = canSendWhatsApp ? buildWhatsAppUrl(whatsAppMessage) : "#";

  return (
    <div className="space-y-8">
      {isPreviewData ? (
        <div className="rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-sm text-slate-950">
          <span className="font-semibold">Mode pratinjau:</span> Data barang
          menggunakan contoh sementara karena variabel Supabase belum diatur.
        </div>
      ) : null}

      {adjustmentNotices.length > 0 ? (
        <div
          role="status"
          className="rounded-xl border border-accent-border bg-accent-soft p-4 text-sm text-slate-950"
        >
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-slate-800">
            Penyesuaian Pilihan Otomatis
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {adjustmentNotices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {selectedEntries.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center shadow-xs">
          <h2 className="font-heading text-xl font-bold text-slate-950">
            Belum ada barang yang dipilih
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Pilih kamera, lensa, atau perlengkapan lainnya di halaman katalog
            untuk mengisi Form Sewa dan menanyakan ketersediaan ke admin.
          </p>
          <div className="mt-6">
            <LinkButton href="/katalog" variant="primary" className="min-h-12">
              Pilih Barang di Katalog
            </LinkButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Unit yang Disewa */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-lg font-bold text-slate-950">
                Unit yang Disewa ({selectedEntries.length})
              </h2>
              <button
                type="button"
                onClick={clearItems}
                className="inline-flex min-h-10 items-center gap-1.5 px-2 text-sm font-medium text-danger hover:underline cursor-pointer"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                <span>Kosongkan semua</span>
              </button>
            </div>

            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border/80 bg-surface shadow-xs">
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
                        <p className="font-heading text-base font-bold text-slate-950">
                          {item.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-600 tabular-nums">
                          {formatRupiah(item.price_per_day)}/hari · Stok:{" "}
                          {item.stock} unit
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-950 tabular-nums">
                          Subtotal harian: {formatRupiah(dailySubtotal)}/hari
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div
                        className="inline-flex items-center rounded-lg border border-slate-900 bg-surface"
                        aria-label={`Ubah jumlah ${item.name}`}
                      >
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id, item.stock)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="flex size-10 items-center justify-center rounded-l-lg text-slate-900 transition-colors hover:bg-slate-900 hover:text-white cursor-pointer"
                        >
                          <Minus aria-hidden="true" className="size-4" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold tabular-nums text-slate-950">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(item.id, item.stock)}
                          disabled={quantity >= item.stock}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="flex size-10 items-center justify-center rounded-r-lg text-slate-900 transition-colors enabled:hover:bg-slate-900 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex min-h-10 items-center gap-1 px-2 text-sm text-slate-600 hover:text-danger hover:underline cursor-pointer"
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

          {/* Kolom Kanan: FORM SEWA Lengkap & Estimasi */}
          <div className="space-y-6 rounded-xl border border-border/80 bg-surface p-6 shadow-xs lg:col-span-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Data Pemesanan
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-slate-950">
                Form Sewa
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Maksimal durasi sewa <strong>{MAX_RENTAL_DAYS} hari</strong>{" "}
                (inklusif). Jam pengambilan &amp; pengembalian pukul{" "}
                <strong>07:00 – 22:00 WIB</strong>.
              </p>
            </div>

            <div className="space-y-4">
              {/* Nama Lengkap */}
              <div>
                <label
                  htmlFor="booking-full-name"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                >
                  <User aria-hidden="true" className="size-3.5 text-slate-400" />
                  <span>Nama Lengkap</span>
                  <span className="text-danger">*</span>
                </label>
                <input
                  id="booking-full-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Masukkan nama lengkap sesuai KTP"
                  required
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-800 focus:bg-surface focus:outline-none"
                />
              </div>

              {/* Tanggal & Jam Pengambilan */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-start-date"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                  >
                    <Calendar
                      aria-hidden="true"
                      className="size-3.5 text-slate-400"
                    />
                    <span>Tanggal Pengambilan</span>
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
                    htmlFor="booking-pickup-time"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                  >
                    <Clock
                      aria-hidden="true"
                      className="size-3.5 text-slate-400"
                    />
                    <span>Jam Pengambilan</span>
                  </label>
                  <select
                    id="booking-pickup-time"
                    value={pickupTime}
                    onChange={(event) => setPickupTime(event.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-slate-950 tabular-nums focus:border-slate-800 focus:bg-surface focus:outline-none cursor-pointer"
                  >
                    {OPERATING_TIME_SLOTS.map((slot) => (
                      <option key={`pickup-${slot}`} value={slot}>
                        {slot} WIB
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tanggal & Jam Pengembalian */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-end-date"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                  >
                    <Calendar
                      aria-hidden="true"
                      className="size-3.5 text-slate-400"
                    />
                    <span>Tanggal Pengembalian</span>
                  </label>
                  <input
                    id="booking-end-date"
                    type="date"
                    min={effectiveStartDate}
                    max={maxEndDate || undefined}
                    value={effectiveEndDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-slate-950 tabular-nums focus:border-slate-800 focus:bg-surface focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-return-time"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                  >
                    <Clock
                      aria-hidden="true"
                      className="size-3.5 text-slate-400"
                    />
                    <span>Jam Pengembalian</span>
                  </label>
                  <select
                    id="booking-return-time"
                    value={returnTime}
                    onChange={(event) => setReturnTime(event.target.value)}
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-slate-950 tabular-nums focus:border-slate-800 focus:bg-surface focus:outline-none cursor-pointer"
                  >
                    {OPERATING_TIME_SLOTS.map((slot) => (
                      <option key={`return-${slot}`} value={slot}>
                        {slot} WIB
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {dateError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
                >
                  {dateError}
                </p>
              ) : null}

              {timeError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
                >
                  {timeError}
                </p>
              ) : null}

              {/* Keperluan Sewa Untuk */}
              <div>
                <label
                  htmlFor="booking-purpose"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600"
                >
                  <FileText
                    aria-hidden="true"
                    className="size-3.5 text-slate-400"
                  />
                  <span>Keperluan Sewa Untuk</span>
                  <span className="text-danger">*</span>
                </label>
                <textarea
                  id="booking-purpose"
                  rows={2}
                  value={purpose}
                  onChange={(event) => setPurpose(event.target.value)}
                  placeholder="Contoh: Liputan wedding, konten YouTube, foto produk, dokumentasi event..."
                  required
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-800 focus:bg-surface focus:outline-none"
                />
              </div>
            </div>

            {/* Ringkasan Estimasi Harga Normal */}
            <div className="space-y-3 border-t border-border/80 pt-5 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Durasi sewa (maks. {MAX_RENTAL_DAYS} hari)</span>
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
                    Tarif normal dalam Rupiah
                  </p>
                </div>
                <p className="font-heading text-2xl font-bold tabular-nums text-white">
                  {formatRupiah(estimate.estimatedTotal)}
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                <Tag
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0 text-slate-800"
                />
                <p>
                  <strong>Info Promo:</strong> Tersedia promo{" "}
                  <strong>Sewa 2 Hari, Gratis Tambahan 1 Hari</strong> —
                  penerapan promo dihitung &amp; dikonfirmasi langsung oleh
                  admin saat chat WhatsApp.
                </p>
              </div>
            </div>

            {missingFieldHint && !dateError && !timeError ? (
              <p className="rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-slate-800">
                {missingFieldHint}
              </p>
            ) : null}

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
                  <span>Tanya Ketersediaan Alat ke Admin</span>
                </a>

                <details className="rounded-lg border border-border bg-background p-3.5 text-xs text-slate-600">
                  <summary className="cursor-pointer font-semibold text-slate-950">
                    Pratinjau Form Sewa WhatsApp
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-600">
                    {whatsAppMessage}
                  </pre>
                </details>
              </div>
            ) : (
              <Button variant="whatsapp" disabled className="min-h-12 w-full">
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                <span>Tanya Ketersediaan Alat ke Admin</span>
              </Button>
            )}

            <p className="text-xs leading-relaxed text-slate-600">
              Stok adalah jumlah unit yang dimiliki toko, bukan sisa per
              tanggal. Ketersediaan tanggal, syarat sewa, penerapan promo, dan
              pembayaran akan dikonfirmasi admin di chat WhatsApp.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
