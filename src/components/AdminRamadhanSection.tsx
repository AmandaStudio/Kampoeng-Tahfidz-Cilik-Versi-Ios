import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { CalendarDays, Camera, Edit3, ImageIcon, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { createId, kompresGambar } from '../lib/storage';
import { AppData, RamadhanActivity, ToastKind } from '../types';
import { getGregorianFull, getGregorianLabel } from './RamadhanView';

interface AdminRamadhanSectionProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData, successMessage?: string) => boolean;
  onRequestConfirm: (opts: {
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  }) => void;
  onToast: (kind: ToastKind, text: string) => void;
}

export function AdminRamadhanSection({
  data,
  onUpdateData,
  onRequestConfirm,
  onToast,
}: AdminRamadhanSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [waktu, setWaktu] = useState('');
  const [keterangan, setKeterangan] = useState('');

  // Calendar editor state
  const [startDate, setStartDate] = useState(data.ramadhanStartDate || '2027-02-08');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [dayJudul, setDayJudul] = useState('');
  const [dayWaktu, setDayWaktu] = useState('');
  const [dayKet, setDayKet] = useState('');

  useEffect(() => {
    setStartDate(data.ramadhanStartDate || '2027-02-08');
  }, [data.ramadhanStartDate]);

  useEffect(() => {
    const info = data.ramadhanCalendar[String(selectedDay)];
    setDayJudul(info?.judul || '');
    setDayWaktu(info?.waktu || '');
    setDayKet(info?.keterangan || '');
  }, [selectedDay, data.ramadhanCalendar]);

  function resetActivityForm() {
    setEditingId(null);
    setJudul('');
    setWaktu('');
    setKeterangan('');
  }

  function handleSaveActivity(e: FormEvent) {
    e.preventDefault();
    const cleanJudul = judul.trim();
    if (!cleanJudul) {
      onToast('error', 'Judul kegiatan wajib diisi.');
      return;
    }

    if (editingId) {
      const ok = onUpdateData((prev) => ({
        ...prev,
        ramadhanActivities: prev.ramadhanActivities.map((a) =>
          a.id === editingId
            ? {
                ...a,
                judul: cleanJudul,
                waktu: waktu.trim() || undefined,
                keterangan: keterangan.trim(),
              }
            : a
        ),
      }), `Kegiatan "${cleanJudul}" berhasil diperbarui.`);
      if (ok) resetActivityForm();
      return;
    }

    const newAct: RamadhanActivity = {
      id: createId('ram'),
      judul: cleanJudul,
      waktu: waktu.trim() || undefined,
      keterangan: keterangan.trim(),
      fotos: [null, null, null, null],
    };

    const ok = onUpdateData(
      (prev) => ({
        ...prev,
        ramadhanActivities: [...prev.ramadhanActivities, newAct],
      }),
      `Kegiatan "${cleanJudul}" ditambahkan. Silakan unggah hingga 4 foto dokumentasi.`
    );
    if (ok) resetActivityForm();
  }

  function startEdit(act: RamadhanActivity) {
    setEditingId(act.id);
    setJudul(act.judul);
    setWaktu(act.waktu || '');
    setKeterangan(act.keterangan);
  }

  function handleDeleteActivity(act: RamadhanActivity) {
    onRequestConfirm({
      title: `Hapus kegiatan "${act.judul}"?`,
      description: 'Judul, keterangan, dan seluruh 4 slot foto pada kegiatan ini akan dihapus.',
      confirmLabel: 'Hapus Kegiatan',
      destructive: true,
      onConfirm: () => {
        onUpdateData(
          (prev) => ({
            ...prev,
            ramadhanActivities: prev.ramadhanActivities.filter((a) => a.id !== act.id),
          }),
          `Kegiatan "${act.judul}" berhasil dihapus.`
        );
        if (editingId === act.id) resetActivityForm();
      },
    });
  }

  async function handleUploadSlot(activityId: string, slotIdx: number, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const base64 = await kompresGambar(file, 640);
      onUpdateData((prev) => ({
        ...prev,
        ramadhanActivities: prev.ramadhanActivities.map((a) => {
          if (a.id !== activityId) return a;
          const nextFotos: Array<string | null> = [0, 1, 2, 3].map((i) =>
            i === slotIdx ? base64 : a.fotos[i] || null
          );
          return { ...a, fotos: nextFotos };
        }),
      }), `Foto Slot ${slotIdx + 1} berhasil diunggah.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  }

  function handleRemoveSlot(activityId: string, slotIdx: number) {
    onUpdateData((prev) => ({
      ...prev,
      ramadhanActivities: prev.ramadhanActivities.map((a) => {
        if (a.id !== activityId) return a;
        const nextFotos: Array<string | null> = [0, 1, 2, 3].map((i) =>
          i === slotIdx ? null : a.fotos[i] || null
        );
        return { ...a, fotos: nextFotos };
      }),
    }), `Foto Slot ${slotIdx + 1} dihapus.`);
  }

  function handleSaveStartDate() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      onToast('error', 'Format tanggal mulai Ramadhan tidak valid.');
      return;
    }
    onUpdateData(
      (prev) => ({ ...prev, ramadhanStartDate: startDate }),
      'Tanggal perkiraan 1 Ramadhan 1448 H diperbarui.'
    );
  }

  function handleSaveCalendarDay(e: FormEvent) {
    e.preventDefault();
    const j = dayJudul.trim();
    const w = dayWaktu.trim();
    const k = dayKet.trim();

    if (!j && !w && !k) {
      onUpdateData((prev) => {
        const nextCal = { ...prev.ramadhanCalendar };
        delete nextCal[String(selectedDay)];
        return { ...prev, ramadhanCalendar: nextCal };
      }, `Agenda ${selectedDay} Ramadhan dikosongkan.`);
      return;
    }

    onUpdateData((prev) => ({
      ...prev,
      ramadhanCalendar: {
        ...prev.ramadhanCalendar,
        [String(selectedDay)]: {
          judul: j || 'Kegiatan Ramadhan',
          waktu: w || undefined,
          keterangan: k || undefined,
        },
      },
    }), `Agenda ${selectedDay} Ramadhan berhasil disimpan.`);
  }

  function handleClearDay() {
    onUpdateData((prev) => {
      const nextCal = { ...prev.ramadhanCalendar };
      delete nextCal[String(selectedDay)];
      return { ...prev, ramadhanCalendar: nextCal };
    }, `Agenda ${selectedDay} Ramadhan berhasil dihapus.`);
  }

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="mt-6 space-y-8">
      {/* SECTION 1: DAFTAR KEGIATAN & 4 SLOT FOTO */}
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-emerald-800" />
          <h3 className="text-base font-bold text-slate-900">
            1. Kelola Judul Kegiatan, Keterangan & 4 Slot Foto
          </h3>
        </div>

        <form
          onSubmit={handleSaveActivity}
          className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900">
              {editingId ? 'Edit Judul & Keterangan Kegiatan' : 'Tambah Kegiatan Ramadhan 2027 Baru'}
            </h4>
            {editingId && (
              <button
                type="button"
                onClick={resetActivityForm}
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Batal Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Kegiatan *
              </label>
              <input
                type="text"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Pesantren Kilat & Buka Puasa Bersama"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Waktu / Tanggal (Opsional)
              </label>
              <input
                type="text"
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                placeholder="Contoh: 10–12 Ramadhan · 08.00 WIB"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Keterangan Kegiatan
            </label>
            <textarea
              rows={3}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Tuliskan penjelasan lengkap kegiatan, peserta, perlengkapan, atau target hafalan..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId ? 'Simpan Perubahan Kegiatan' : 'Tambah Kegiatan'}
          </button>
        </form>

        {/* List of activities with 4 photo upload slots each */}
        {data.ramadhanActivities.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Belum ada kegiatan Ramadhan 2027. Tambahkan judul kegiatan pertama di formulir atas untuk mulai mengisi 4 slot foto dokumentasi.
          </p>
        ) : (
          <div className="space-y-4">
            {data.ramadhanActivities.map((act, idx) => (
              <div key={act.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-emerald-950">
                      <span className="mr-1.5 font-mono text-amber-700">{idx + 1}.</span>
                      {act.judul}
                    </p>
                    {act.waktu && <p className="mt-0.5 text-xs text-slate-500">{act.waktu}</p>}
                    {act.keterangan && (
                      <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600">{act.keterangan}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(act)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteActivity(act)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>

                {/* 4 Upload Slots */}
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-slate-600">
                    4 Slot Foto Kegiatan (otomatis dikompres agar hemat penyimpanan)
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const src = act.fotos?.[slotIdx];
                      return (
                        <div
                          key={slotIdx}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                        >
                          <div className="relative aspect-[4/3] w-full bg-slate-100">
                            {src ? (
                              <>
                                <img
                                  src={src}
                                  alt={`${act.judul} — Slot ${slotIdx + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSlot(act.id, slotIdx)}
                                  aria-label={`Hapus foto slot ${slotIdx + 1}`}
                                  className="absolute top-1.5 right-1.5 rounded-full bg-neutral-950/75 p-1 text-white hover:bg-red-600"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
                                <ImageIcon className="h-5 w-5" />
                                <span className="mt-1 text-[11px]">Slot {slotIdx + 1}</span>
                              </div>
                            )}
                          </div>
                          <label className="flex cursor-pointer items-center justify-center gap-1 border-t border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50">
                            <Upload className="h-3.5 w-3.5" />
                            {src ? `Ganti Foto ${slotIdx + 1}` : `Upload Foto ${slotIdx + 1}`}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleUploadSlot(act.id, slotIdx, e)}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: KALENDER BULAN RAMADHAN (1 - 30 RAMADHAN) */}
      <div className="space-y-4 border-t border-slate-200 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-emerald-800" />
            <h3 className="text-base font-bold text-slate-900">
              2. Kalender Kegiatan Selama Bulan Ramadhan (1–30 Ramadhan 1448 H)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="ramStartDate" className="text-xs font-semibold text-slate-700">
              Mulai 1 Ramadhan:
            </label>
            <input
              id="ramStartDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleSaveStartDate}
              className="whitespace-nowrap rounded-lg border border-emerald-700 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              Simpan Tanggal
            </button>
          </div>
        </div>

        {/* Interactive 30-day selector */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
          {days.map((day) => {
            const info = data.ramadhanCalendar[String(day)];
            const hasEvent = Boolean(info && (info.judul || info.keterangan));
            const isSelected = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`flex min-h-[68px] flex-col items-start justify-between rounded-xl border p-2 text-left transition ${
                  isSelected
                    ? 'border-amber-500 bg-amber-300 text-neutral-950 ring-2 ring-amber-400/50'
                    : hasEvent
                      ? 'border-emerald-700 bg-emerald-900 text-white hover:bg-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400'
                }`}
              >
                <div className="flex w-full items-baseline justify-between gap-1">
                  <span className="font-mono text-xs font-bold tabular-nums">{day}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      isSelected ? 'text-neutral-800' : hasEvent ? 'text-amber-200' : 'text-slate-500'
                    }`}
                  >
                    {getGregorianLabel(startDate, day)}
                  </span>
                </div>
                <span
                  className={`line-clamp-2 text-[10px] font-medium leading-tight ${
                    isSelected ? 'text-neutral-950' : hasEvent ? 'text-emerald-50' : 'text-slate-400'
                  }`}
                >
                  {hasEvent ? info.judul : 'Kosong'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Editor Form */}
        <form
          onSubmit={handleSaveCalendarDay}
          className="space-y-4 rounded-xl border border-amber-300 bg-amber-50/60 p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-sm font-bold text-neutral-950">
              Isi Agenda: {selectedDay} Ramadhan 1448 H
            </h4>
            <span className="text-xs font-medium text-neutral-700">
              {getGregorianFull(startDate, selectedDay)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Agenda Hari Ini
              </label>
              <input
                type="text"
                value={dayJudul}
                onChange={(e) => setDayJudul(e.target.value)}
                placeholder="Contoh: Setoran Juz 30 & Kisah Sahabat"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jam / Waktu (Opsional)
              </label>
              <input
                type="text"
                value={dayWaktu}
                onChange={(e) => setDayWaktu(e.target.value)}
                placeholder="Contoh: 08.00 – 11.30 WIB"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Keterangan / Rincian
            </label>
            <textarea
              rows={2}
              value={dayKet}
              onChange={(e) => setDayKet(e.target.value)}
              placeholder="Catatan tambahan untuk wali santri dan santri..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-4 py-2 text-sm font-bold text-amber-200 transition hover:bg-emerald-900"
            >
              <Save className="h-4 w-4" />
              Simpan Agenda Hari {selectedDay}
            </button>
            {data.ramadhanCalendar[String(selectedDay)] && (
              <button
                type="button"
                onClick={handleClearDay}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Kosongkan Hari Ini
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
