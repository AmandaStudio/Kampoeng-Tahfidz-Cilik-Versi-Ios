import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Edit3,
  ImageIcon,
  Link2,
  Newspaper,
  Plus,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { createId, kompresGambar, parseVideoSource } from '../lib/storage';
import { AppData, BeritaKegiatan, ToastKind } from '../types';

const MAX_VIDEO_BYTES = 2 * 1024 * 1024; // 2 MB safe cap for localStorage

interface AdminBeritaSectionProps {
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

export function AdminBeritaSection({
  data,
  onUpdateData,
  onRequestConfirm,
  onToast,
}: AdminBeritaSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [videoDrafts, setVideoDrafts] = useState<Record<string, string>>({});

  function resetForm() {
    setEditingId(null);
    setJudul('');
    setTanggal('');
    setDeskripsi('');
  }

  function handleSaveBerita(e: FormEvent) {
    e.preventDefault();
    const cleanJudul = judul.trim();
    if (!cleanJudul) {
      onToast('error', 'Judul kegiatan wajib diisi.');
      return;
    }

    if (editingId) {
      const ok = onUpdateData(
        (prev) => ({
          ...prev,
          beritaList: prev.beritaList.map((b) =>
            b.id === editingId
              ? {
                  ...b,
                  judul: cleanJudul,
                  tanggal: tanggal.trim() || undefined,
                  deskripsi: deskripsi.trim(),
                }
              : b
          ),
        }),
        `Kegiatan "${cleanJudul}" berhasil diperbarui.`
      );
      if (ok) resetForm();
      return;
    }

    const newItem: BeritaKegiatan = {
      id: createId('brt'),
      judul: cleanJudul,
      tanggal: tanggal.trim() || undefined,
      deskripsi: deskripsi.trim(),
      fotos: [null, null, null, null],
      video: null,
    };

    const ok = onUpdateData(
      (prev) => ({
        ...prev,
        beritaList: [newItem, ...prev.beritaList],
      }),
      `Kegiatan "${cleanJudul}" ditambahkan. Silakan unggah hingga 4 foto dan 1 video.`
    );
    if (ok) resetForm();
  }

  function startEdit(item: BeritaKegiatan) {
    setEditingId(item.id);
    setJudul(item.judul);
    setTanggal(item.tanggal || '');
    setDeskripsi(item.deskripsi);
  }

  function handleDelete(item: BeritaKegiatan) {
    onRequestConfirm({
      title: `Hapus kegiatan "${item.judul}"?`,
      description: 'Judul, deskripsi, 4 slot foto, dan slot video pada kegiatan ini akan dihapus.',
      confirmLabel: 'Hapus Kegiatan',
      destructive: true,
      onConfirm: () => {
        onUpdateData(
          (prev) => ({
            ...prev,
            beritaList: prev.beritaList.filter((b) => b.id !== item.id),
          }),
          `Kegiatan "${item.judul}" berhasil dihapus.`
        );
        if (editingId === item.id) resetForm();
      },
    });
  }

  async function handleUploadFoto(
    beritaId: string,
    slotIdx: number,
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const base64 = await kompresGambar(file, 640);
      onUpdateData(
        (prev) => ({
          ...prev,
          beritaList: prev.beritaList.map((b) => {
            if (b.id !== beritaId) return b;
            const nextFotos: Array<string | null> = [0, 1, 2, 3].map((i) =>
              i === slotIdx ? base64 : b.fotos[i] || null
            );
            return { ...b, fotos: nextFotos };
          }),
        }),
        `Foto Slot ${slotIdx + 1} berhasil diunggah.`
      );
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  }

  function handleRemoveFoto(beritaId: string, slotIdx: number) {
    onUpdateData(
      (prev) => ({
        ...prev,
        beritaList: prev.beritaList.map((b) => {
          if (b.id !== beritaId) return b;
          const nextFotos: Array<string | null> = [0, 1, 2, 3].map((i) =>
            i === slotIdx ? null : b.fotos[i] || null
          );
          return { ...b, fotos: nextFotos };
        }),
      }),
      `Foto Slot ${slotIdx + 1} dihapus.`
    );
  }

  function handleSaveVideoUrl(item: BeritaKegiatan) {
    const raw = (videoDrafts[item.id] ?? (item.video?.startsWith('data:') ? '' : item.video || '')).trim();
    if (!raw) {
      onToast('error', 'Masukkan tautan video terlebih dahulu (YouTube, Google Drive, atau URL MP4).');
      return;
    }
    const parsed = parseVideoSource(raw);
    if (!parsed) {
      onToast('error', 'Tautan video tidak valid. Awali dengan https:// atau http://.');
      return;
    }
    onUpdateData(
      (prev) => ({
        ...prev,
        beritaList: prev.beritaList.map((b) =>
          b.id === item.id ? { ...b, video: raw } : b
        ),
      }),
      'Slot video kegiatan berhasil disimpan.'
    );
  }

  function handleUploadVideoFile(beritaId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      onToast('error', 'File yang dipilih harus berupa video (MP4/WebM).');
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      onToast(
        'error',
        'Ukuran video melebihi 2 MB. Untuk video panjang, unggah ke YouTube/Google Drive lalu tempel tautannya.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => onToast('error', 'Gagal membaca file video.');
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') return;
      onUpdateData(
        (prev) => ({
          ...prev,
          beritaList: prev.beritaList.map((b) =>
            b.id === beritaId ? { ...b, video: result } : b
          ),
        }),
        'File video pendek berhasil diunggah.'
      );
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveVideo(beritaId: string) {
    onUpdateData(
      (prev) => ({
        ...prev,
        beritaList: prev.beritaList.map((b) =>
          b.id === beritaId ? { ...b, video: null } : b
        ),
      }),
      'Video pada kegiatan dihapus.'
    );
    setVideoDrafts((prev) => ({ ...prev, [beritaId]: '' }));
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center gap-2">
        <Newspaper className="h-5 w-5 text-emerald-800" />
        <h3 className="text-base font-bold text-slate-900">
          Kelola Informasi &amp; Berita (Khusus Guru)
        </h3>
      </div>

      <form
        onSubmit={handleSaveBerita}
        className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">
            {editingId ? 'Edit Judul & Deskripsi Kegiatan' : 'Tambah Kegiatan / Berita Baru'}
          </h4>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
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
              placeholder="Contoh: Wisuda & Tasmi' Akbar Juz 30"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tanggal Kegiatan (Opsional)
            </label>
            <input
              type="text"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              placeholder="Contoh: 15 Januari 2027"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Deskripsi Kegiatan
          </label>
          <textarea
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Tuliskan cerita atau informasi lengkap mengenai kegiatan ini..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Simpan Perubahan' : 'Tambah Kegiatan'}
        </button>
      </form>

      {data.beritaList.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Belum ada kegiatan di Informasi &amp; Berita. Tambahkan judul kegiatan di formulir atas untuk mengisi 4 foto dan 1 slot video.
        </p>
      ) : (
        <div className="space-y-5">
          {data.beritaList.map((item, idx) => {
            const parsedVideo = parseVideoSource(item.video);
            const urlInput =
              videoDrafts[item.id] ?? (item.video && !item.video.startsWith('data:') ? item.video : '');

            return (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-emerald-950">
                      <span className="mr-1.5 font-mono text-amber-700">{idx + 1}.</span>
                      {item.judul}
                    </p>
                    {item.tanggal && <p className="mt-0.5 text-xs text-slate-500">{item.tanggal}</p>}
                    {item.deskripsi && (
                      <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>

                {/* 4 Photo Slots */}
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-slate-600">
                    4 Slot Foto Kegiatan (otomatis dikompres)
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const src = item.fotos?.[slotIdx];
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
                                  alt={`${item.judul} — Slot ${slotIdx + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFoto(item.id, slotIdx)}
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
                              onChange={(e) => handleUploadFoto(item.id, slotIdx, e)}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 1 Video Slot */}
                <div className="mt-5 rounded-xl border border-amber-300/80 bg-amber-50/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-900">
                      <Video className="h-4 w-4 text-emerald-800" />
                      1 Slot Video Kegiatan (Tautan YouTube / Google Drive / MP4 atau File Pendek maks. 2 MB)
                    </p>
                    {item.video && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVideo(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus Video
                      </button>
                    )}
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) =>
                        setVideoDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Tempel tautan https://youtube.com/watch?v=... atau link .mp4"
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveVideoUrl(item)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-emerald-900"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Simpan Tautan
                    </button>
                    <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      Unggah Video
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleUploadVideoFile(item.id, e)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {parsedVideo && (
                    <p className="mt-2 text-xs font-medium text-emerald-800">
                      {parsedVideo.kind === 'file' && item.video?.startsWith('data:')
                        ? 'Status: File video pendek tersimpan di slot ini.'
                        : `Status: Tautan video siap ditampilkan (${parsedVideo.kind === 'embed' ? 'sematan pemutar' : parsedVideo.kind === 'file' ? 'pemutar langsung' : 'tautan eksternal'}).`}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
