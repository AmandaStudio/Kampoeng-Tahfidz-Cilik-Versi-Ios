import { useState } from 'react';
import { ArrowLeft, CalendarDays, Camera, Clock, ImageIcon, Settings2, X } from 'lucide-react';
import { RamadhanActivity, RamadhanCalendarDay } from '../types';

interface RamadhanViewProps {
  activities: RamadhanActivity[];
  calendar: Record<string, RamadhanCalendarDay>;
  startDate: string;
  onBack: () => void;
  onOpenAdminRamadhan: () => void;
}

export function getGregorianLabel(startIso: string, ramadhanDay: number): string {
  const parts = startIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return '';
  const dt = new Date(parts[0], parts[1] - 1, parts[2] + (ramadhanDay - 1));
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

export function getGregorianFull(startIso: string, ramadhanDay: number): string {
  const parts = startIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return '';
  const dt = new Date(parts[0], parts[1] - 1, parts[2] + (ramadhanDay - 1));
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function RamadhanView({
  activities,
  calendar,
  startDate,
  onBack,
  onOpenAdminRamadhan,
}: RamadhanViewProps) {
  const [activeTab, setActiveTab] = useState<'kegiatan' | 'kalender'>('kegiatan');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  const filledCalendarCount = Object.keys(calendar).length;
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const selectedDayData = calendar[String(selectedDay)];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-back-beranda inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Kembali ke Beranda
        </button>

        <button
          type="button"
          onClick={onOpenAdminRamadhan}
          className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3.5 py-2 text-center text-xs font-semibold text-amber-950 transition hover:bg-amber-100 sm:text-sm"
        >
          <Settings2 className="h-4 w-4 shrink-0" />
          Isi / Kelola oleh Ustadz
        </button>
      </div>

      {/* Header Banner */}
      <section className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-neutral-950 via-emerald-950 to-emerald-900 p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold text-amber-300">
          Ramadhan 1448 H / 2027 · Kampoeng Tahfidz Cilik
        </p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Jadwal Kegiatan Ramadhan 2027
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100/90">
          Daftar program, dokumentasi foto kegiatan, serta kalender agenda selama bulan suci Ramadhan yang diisi dan diperbarui langsung oleh Ustadz/Ustadzah.
        </p>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-emerald-800/80 pt-4 text-xs text-emerald-100 sm:text-sm">
          <span>
            <strong className="font-mono tabular-nums text-amber-300">{activities.length}</strong> Judul Kegiatan
          </span>
          <span>
            <strong className="font-mono tabular-nums text-amber-300">{filledCalendarCount}</strong> / 30 Hari Kalender Terisi
          </span>
        </div>
      </section>

      {/* Segmented Slot Menu: Kegiatan vs Kalender Ramadhan */}
      <div
        role="tablist"
        aria-label="Menu Jadwal Ramadhan 2027"
        className="mt-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'kegiatan'}
          onClick={() => setActiveTab('kegiatan')}
          className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
            activeTab === 'kegiatan'
              ? 'bg-emerald-800 text-amber-200 shadow-sm'
              : 'text-slate-700 hover:bg-white hover:text-slate-900'
          }`}
        >
          <Camera className="h-4 w-4 shrink-0" />
          Daftar Kegiatan & Foto (4 Slot)
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'kalender'}
          onClick={() => setActiveTab('kalender')}
          className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
            activeTab === 'kalender'
              ? 'bg-emerald-800 text-amber-200 shadow-sm'
              : 'text-slate-700 hover:bg-white hover:text-slate-900'
          }`}
        >
          <CalendarDays className="h-4 w-4 shrink-0" />
          Kalender Bulan Ramadhan
        </button>
      </div>

      {/* TAB 1: DAFTAR KEGIATAN (MASING-MASING 4 SLOT FOTO) */}
      {activeTab === 'kegiatan' && (
        <section className="mt-5 space-y-5">
          {activities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-amber-400/80 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950 text-amber-300">
                <Camera className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Jadwal Kegiatan Belum Diisi
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
                Ruang ini disiapkan untuk Ustadz/Ustadzah menambahkan judul kegiatan, keterangan kegiatan, serta 4 foto dokumentasi pada masing-masing kegiatan Ramadhan 2027.
              </p>
              <button
                type="button"
                onClick={onOpenAdminRamadhan}
                className="mt-5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-emerald-900"
              >
                <Settings2 className="h-4 w-4" />
                Masuk Panel Admin untuk Mengisi
              </button>
            </div>
          ) : (
            activities.map((act, idx) => (
              <article
                key={act.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-semibold tabular-nums text-amber-700">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-lg font-bold text-emerald-950">{act.judul}</h3>
                  </div>
                  {act.waktu && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {act.waktu}
                    </span>
                  )}
                </div>

                {act.keterangan && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {act.keterangan}
                  </p>
                )}

                {/* 4 Photo Slots */}
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    Dokumentasi Foto Kegiatan (4 Slot)
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const src = act.fotos?.[slotIdx];
                      if (src) {
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() =>
                              setLightbox({
                                src,
                                caption: `${act.judul} — Foto ${slotIdx + 1}`,
                              })
                            }
                            className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                          >
                            <img
                              src={src}
                              alt={`${act.judul} — Foto ${slotIdx + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                            />
                            <span className="sr-only">Perbesar foto {slotIdx + 1}</span>
                          </button>
                        );
                      }
                      return (
                        <div
                          key={slotIdx}
                          className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-2 text-center text-slate-400"
                        >
                          <ImageIcon className="h-5 w-5" />
                          <span className="mt-1 text-xs font-medium">Slot Foto {slotIdx + 1}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* TAB 2: KALENDER BULAN RAMADHAN (1 - 30 RAMADHAN) */}
      {activeTab === 'kalender' && (
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-emerald-950">
                Kalender Kegiatan Ramadhan 1448 H / 2027
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Perkiraan tanggal Masehi dimulai {getGregorianFull(startDate, 1) || startDate} (mengikuti ketetapan resmi). Klik tanggal untuk melihat rincian kegiatan.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded border border-emerald-700 bg-emerald-800" />
                Ada Kegiatan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded border border-slate-300 bg-slate-50" />
                Belum Diisi
              </span>
            </div>
          </div>

          {/* 30-Day Grid */}
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
            {days.map((day) => {
              const info = calendar[String(day)];
              const hasEvent = Boolean(info && (info.judul || info.keterangan));
              const isSelected = selectedDay === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`flex min-h-[78px] flex-col items-start justify-between rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? 'border-amber-500 bg-amber-300 text-neutral-950 shadow-sm ring-2 ring-amber-400/50'
                      : hasEvent
                        ? 'border-emerald-700 bg-emerald-900 text-white hover:bg-emerald-800'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-white'
                  }`}
                >
                  <div className="flex w-full items-baseline justify-between gap-1">
                    <span className="font-mono text-sm font-bold tabular-nums">{day}</span>
                    <span
                      className={`text-[10px] tabular-nums ${
                        isSelected
                          ? 'text-neutral-800'
                          : hasEvent
                            ? 'text-amber-200'
                            : 'text-slate-500'
                      }`}
                    >
                      {getGregorianLabel(startDate, day)}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 line-clamp-2 text-[11px] font-medium leading-tight ${
                      isSelected
                        ? 'text-neutral-950'
                        : hasEvent
                          ? 'text-emerald-50'
                          : 'text-slate-400'
                    }`}
                  >
                    {hasEvent ? info.judul || 'Kegiatan terjadwal' : '—'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Day Detail */}
          <div className="mt-6 rounded-xl border border-amber-300/80 bg-amber-50/70 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-base font-bold text-neutral-950">
                {selectedDay} Ramadhan 1448 H
              </h4>
              <span className="text-xs font-medium text-neutral-700">
                {getGregorianFull(startDate, selectedDay)}
              </span>
            </div>

            {selectedDayData && (selectedDayData.judul || selectedDayData.keterangan) ? (
              <div className="mt-3 space-y-1.5 text-sm text-neutral-900">
                <p className="font-bold text-emerald-950">
                  {selectedDayData.judul || 'Kegiatan Ramadhan'}
                </p>
                {selectedDayData.waktu && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                    <Clock className="h-3.5 w-3.5" />
                    {selectedDayData.waktu}
                  </p>
                )}
                {selectedDayData.keterangan && (
                  <p className="whitespace-pre-line pt-1 leading-relaxed text-neutral-800">
                    {selectedDayData.keterangan}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-neutral-700">
                Belum ada kegiatan yang dijadwalkan untuk tanggal ini. Ustadz/Ustadzah dapat menambahkannya melalui Panel Admin.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Lightbox Modal for Enlarged Activity Photos */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl bg-neutral-900 p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Tutup foto"
              className="absolute top-5 right-5 rounded-full bg-neutral-950/75 p-2 text-white hover:bg-neutral-950"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.caption}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            <p className="mt-2.5 px-2 pb-1 text-center text-sm font-medium text-amber-200">
              {lightbox.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
