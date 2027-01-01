import { ChangeEvent, FormEvent, useState } from 'react';
import {
  BookOpen,
  Edit3,
  GraduationCap,
  Plus,
  Save,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { DEFAULT_AVATAR, createId, kompresGambar } from '../lib/storage';
import { AppData, ToastKind, UstadzProfile } from '../types';

interface AdminUstadzSectionProps {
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

export function AdminUstadzSection({
  data,
  onUpdateData,
  onRequestConfirm,
  onToast,
}: AdminUstadzSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [pendidikan, setPendidikan] = useState('');
  const [bidang, setBidang] = useState('');
  const [foto, setFoto] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setNama('');
    setPendidikan('');
    setBidang('');
    setFoto(null);
  }

  async function handleFormFoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const base64 = await kompresGambar(file, 360);
      setFoto(base64);
      onToast('info', 'Foto profil siap disimpan.');
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanPendidikan = pendidikan.trim();
    const cleanBidang = bidang.trim();

    if (!cleanNama || !cleanPendidikan || !cleanBidang) {
      onToast('error', 'Mohon lengkapi nama, pendidikan, dan bidang pengajar.');
      return;
    }

    if (editingId) {
      const ok = onUpdateData(
        (prev) => ({
          ...prev,
          ustadzList: prev.ustadzList.map((u) =>
            u.id === editingId
              ? {
                  ...u,
                  nama: cleanNama,
                  pendidikan: cleanPendidikan,
                  bidang: cleanBidang,
                  foto,
                }
              : u
          ),
        }),
        `Profil "${cleanNama}" berhasil diperbarui.`
      );
      if (ok) resetForm();
      return;
    }

    const newItem: UstadzProfile = {
      id: createId('ust'),
      nama: cleanNama,
      pendidikan: cleanPendidikan,
      bidang: cleanBidang,
      foto,
    };

    const ok = onUpdateData(
      (prev) => ({
        ...prev,
        ustadzList: [...prev.ustadzList, newItem],
      }),
      `Profil "${cleanNama}" berhasil ditambahkan.`
    );
    if (ok) resetForm();
  }

  function startEdit(item: UstadzProfile) {
    setEditingId(item.id);
    setNama(item.nama);
    setPendidikan(item.pendidikan);
    setBidang(item.bidang);
    setFoto(item.foto || null);
  }

  function handleDelete(item: UstadzProfile) {
    onRequestConfirm({
      title: `Hapus profil "${item.nama}"?`,
      description: 'Data foto profil, pendidikan, dan bidang pengajar akan dihapus dari halaman Profil & Kontak.',
      confirmLabel: 'Hapus Profil',
      destructive: true,
      onConfirm: () => {
        onUpdateData(
          (prev) => ({
            ...prev,
            ustadzList: prev.ustadzList.filter((u) => u.id !== item.id),
          }),
          `Profil "${item.nama}" berhasil dihapus.`
        );
        if (editingId === item.id) resetForm();
      },
    });
  }

  async function handleQuickUploadFoto(id: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const base64 = await kompresGambar(file, 360);
      onUpdateData(
        (prev) => ({
          ...prev,
          ustadzList: prev.ustadzList.map((u) => (u.id === id ? { ...u, foto: base64 } : u)),
        }),
        'Foto profil berhasil diperbarui.'
      );
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center gap-2">
        <UserCheck className="h-5 w-5 text-emerald-800" />
        <h3 className="text-base font-bold text-slate-900">
          Kelola Profil Ustadz / Ustadzah
        </h3>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">
            {editingId ? 'Edit Profil Pengajar' : 'Tambah Profil Ustadz / Ustadzah Baru'}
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

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {/* Photo Picker */}
          <div className="flex shrink-0 flex-col items-center gap-2">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-slate-300 bg-white">
              <img
                src={foto || DEFAULT_AVATAR}
                alt="Preview foto profil"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              {foto && (
                <button
                  type="button"
                  onClick={() => setFoto(null)}
                  aria-label="Hapus foto profil"
                  className="absolute top-1 right-1 rounded-full bg-neutral-950/75 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50">
              <Upload className="h-3.5 w-3.5" />
              {foto ? 'Ganti Foto' : 'Upload Foto'}
              <input type="file" accept="image/*" onChange={handleFormFoto} className="sr-only" />
            </label>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap Ustadz / Ustadzah *
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ust. Sulhan, S.Pd.I"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pendidikan *
              </label>
              <input
                type="text"
                required
                value={pendidikan}
                onChange={(e) => setPendidikan(e.target.value)}
                placeholder="Contoh: S1 Pendidikan Agama Islam"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pengajar Bidang Apa di Pesantren *
              </label>
              <input
                type="text"
                required
                value={bidang}
                onChange={(e) => setBidang(e.target.value)}
                placeholder="Contoh: Tahfidz Juz 30 & Tahsin"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Simpan Perubahan Profil' : 'Tambah Profil Pengajar'}
        </button>
      </form>

      {data.ustadzList.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Belum ada profil ustadz/ustadzah. Tambahkan melalui formulir di atas agar muncul pada menu Profil Ustadz / Ustadzah.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.ustadzList.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start gap-4">
                <div className="flex shrink-0 flex-col items-center gap-1.5">
                  <img
                    src={u.foto || DEFAULT_AVATAR}
                    alt={u.nama}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                  />
                  <label className="cursor-pointer text-[11px] font-semibold text-emerald-800 hover:underline">
                    Ganti Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleQuickUploadFoto(u.id, e)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <h4 className="text-base font-bold text-emerald-950">{u.nama}</h4>
                  <p className="flex items-start gap-1.5 text-xs text-slate-600">
                    <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>{u.pendidikan}</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-xs text-slate-600">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>{u.bidang}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => startEdit(u)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(u)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
