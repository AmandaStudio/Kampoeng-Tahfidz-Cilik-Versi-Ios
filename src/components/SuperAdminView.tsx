import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileCode2,
  KeyRound,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCog,
} from 'lucide-react';
import {
  ParsedBackup,
  applyImportedBackup,
  createId,
  exportDataJson,
  formatTanggalIndonesia,
  parseBackupJsonText,
} from '../lib/storage';
import { AppData, ToastKind, UstadzAccount } from '../types';
import { ConfirmDialog } from './ConfirmDialog';
import { JsonBackupModal } from './JsonBackupModal';

interface SuperAdminViewProps {
  data: AppData;
  isSuperAdminLoggedIn: boolean;
  onSuperAdminLogin: () => void;
  onSuperAdminLogout: () => void;
  onOpenAdminAsSuper: () => void;
  onUpdateData: (updater: (prev: AppData) => AppData, successMessage?: string) => boolean;
  onBack: () => void;
  onToast: (kind: ToastKind, text: string) => void;
}

export function SuperAdminView({
  data,
  isSuperAdminLoggedIn,
  onSuperAdminLogin,
  onSuperAdminLogout,
  onOpenAdminAsSuper,
  onUpdateData,
  onBack,
  onToast,
}: SuperAdminViewProps) {
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Ustadz account CRUD
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [pass, setPass] = useState('');
  const [bidang, setBidang] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Super Admin credential change
  const [newSaUser, setNewSaUser] = useState(data.settings.superAdminUser);
  const [newSaPass, setNewSaPass] = useState('');
  const [newSaPassConfirm, setNewSaPassConfirm] = useState('');

  const [confirmTarget, setConfirmTarget] = useState<UstadzAccount | null>(null);
  const [pendingBackup, setPendingBackup] = useState<ParsedBackup | null>(null);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  async function handleDownloadHtmlFile() {
    setDownloadingHtml(true);
    try {
      let htmlText = '';
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        const res = await fetch('/kampoeng-tahfidz-cilik.html', { cache: 'no-store' });
        if (res.ok) {
          htmlText = await res.text();
        }
      }
      if (!htmlText) {
        // Offline file:// fallback: clone current self-contained document with empty #root
        const clone = document.documentElement.cloneNode(true) as HTMLElement;
        const rootEl = clone.querySelector('#root');
        if (rootEl) rootEl.innerHTML = '';
        htmlText = '<!doctype html>\n' + clone.outerHTML;
      }

      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kampoeng-tahfidz-cilik.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast('success', 'File kampoeng-tahfidz-cilik.html berhasil diunduh.');
    } catch {
      onToast('error', 'Gagal mengunduh file HTML. Silakan coba lagi.');
    } finally {
      setDownloadingHtml(false);
    }
  }

  function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseBackupJsonText(String(reader.result));
        setPendingBackup(parsed);
      } catch (err) {
        onToast('error', (err as Error).message || 'File backup JSON tidak valid.');
      }
    };
    reader.readAsText(file);
  }

  function handleConfirmImport(mode: 'merge' | 'replace') {
    if (!pendingBackup) return;
    const backup = pendingBackup;
    setPendingBackup(null);
    onUpdateData(
      (prev) => applyImportedBackup(prev, backup, mode, true),
      mode === 'merge'
        ? 'Data backup JSON berhasil digabungkan.'
        : 'Seluruh data lokal berhasil dipulihkan dari backup JSON.'
    );
  }

  function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    if (
      loginUser.trim().toLowerCase() === data.settings.superAdminUser.trim().toLowerCase() &&
      loginPass === data.settings.superAdminPass
    ) {
      onSuperAdminLogin();
      setLoginUser('');
      setLoginPass('');
      setNewSaUser(data.settings.superAdminUser);
      onToast('success', 'Berhasil masuk ke halaman Super Admin.');
    } else {
      onToast('error', 'ID atau kata sandi Super Admin tidak sesuai.');
    }
  }

  function resetAccountForm() {
    setEditingId(null);
    setNama('');
    setUsername('');
    setPass('');
    setBidang('');
  }

  function handleSaveUstadzAccount(e: FormEvent) {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanUser = username.trim().replace(/\s+/g, '');
    const cleanPass = pass.trim();
    const cleanBidang = bidang.trim();

    if (!cleanNama || !cleanUser || !cleanPass) {
      onToast('error', 'Nama, ID login (username), dan kata sandi wajib diisi.');
      return;
    }
    if (cleanUser.length < 3) {
      onToast('error', 'ID login minimal 3 karakter tanpa spasi.');
      return;
    }
    if (cleanPass.length < 6) {
      onToast('error', 'Kata sandi akun Ustadz minimal 6 karakter.');
      return;
    }

    const duplicate = data.ustadzAccounts.find(
      (a) => a.username.toLowerCase() === cleanUser.toLowerCase() && a.id !== editingId
    );
    if (duplicate) {
      onToast('error', `ID login "${cleanUser}" sudah digunakan oleh akun lain.`);
      return;
    }

    if (editingId) {
      const ok = onUpdateData(
        (prev) => ({
          ...prev,
          ustadzAccounts: prev.ustadzAccounts.map((a) =>
            a.id === editingId
              ? {
                  ...a,
                  nama: cleanNama,
                  username: cleanUser,
                  pass: cleanPass,
                  bidang: cleanBidang || undefined,
                }
              : a
          ),
        }),
        `Akun Ustadz "${cleanNama}" berhasil diperbarui.`
      );
      if (ok) resetAccountForm();
      return;
    }

    const newAccount: UstadzAccount = {
      id: createId('acc'),
      nama: cleanNama,
      username: cleanUser,
      pass: cleanPass,
      bidang: cleanBidang || undefined,
      createdAt: formatTanggalIndonesia(),
    };

    const ok = onUpdateData(
      (prev) => ({
        ...prev,
        ustadzAccounts: [...prev.ustadzAccounts, newAccount],
      }),
      `Akun Ustadz "${cleanNama}" berhasil dibuat.`
    );
    if (ok) resetAccountForm();
  }

  function handleUpdateSuperAdminCreds(e: FormEvent) {
    e.preventDefault();
    const cleanUser = newSaUser.trim().replace(/\s+/g, '');
    if (cleanUser.length < 3) {
      onToast('error', 'ID Super Admin minimal 3 karakter tanpa spasi.');
      return;
    }
    if (newSaPass && newSaPass.length < 6) {
      onToast('error', 'Kata sandi Super Admin baru minimal 6 karakter.');
      return;
    }
    if (newSaPass && newSaPass !== newSaPassConfirm) {
      onToast('error', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }

    onUpdateData(
      (prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          superAdminUser: cleanUser,
          superAdminPass: newSaPass ? newSaPass : prev.settings.superAdminPass,
        },
      }),
      'Kredensial Super Admin berhasil diperbarui.'
    );
    setNewSaPass('');
    setNewSaPassConfirm('');
  }

  if (!isSuperAdminLoggedIn) {
    return (
      <div>
        <button
          type="button"
          onClick={onBack}
          className="btn-back-beranda mb-5 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Kembali ke Beranda
        </button>

        <section className="mx-auto max-w-md rounded-2xl border border-amber-500/40 bg-gradient-to-br from-neutral-950 via-neutral-900 to-emerald-950 p-6 text-white shadow-lg sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-neutral-950">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white">Akses Super Admin</h2>
              <p className="text-xs text-amber-300">Khusus Pengelola Utama Lembaga</p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="saUser" className="mb-1 block text-xs font-semibold text-stone-200">
                ID Super Admin
              </label>
              <input
                id="saUser"
                type="text"
                autoComplete="username"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Masukkan ID Super Admin"
                className="w-full rounded-lg border border-emerald-700/70 bg-neutral-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="saPass" className="mb-1 block text-xs font-semibold text-stone-200">
                Kata Sandi Super Admin
              </label>
              <div className="relative">
                <input
                  id="saPass"
                  type={showLoginPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-emerald-700/70 bg-neutral-950/70 py-2.5 pr-11 pl-3.5 text-sm text-white placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  aria-label={showLoginPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:text-white"
                >
                  {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full whitespace-nowrap rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-300"
            >
              Masuk Panel Super Admin
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-back-beranda inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Kembali ke Beranda
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAdminAsSuper}
            className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-center text-xs font-semibold text-amber-200 transition hover:bg-emerald-900 sm:text-sm"
          >
            <UserCog className="h-4 w-4 shrink-0" />
            Buka Panel Admin Ustadz
          </button>
          <button
            type="button"
            onClick={() => {
              onSuperAdminLogout();
              onToast('info', 'Anda telah keluar dari Super Admin.');
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            Keluar Super Admin
          </button>
        </div>
      </div>

      {/* Header */}
      <section className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-neutral-950 via-neutral-900 to-emerald-950 p-6 text-white sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-neutral-950">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">Panel Super Admin</h2>
            <p className="text-xs text-amber-300 sm:text-sm">
              Kelola akun login Ustadz/Ustadzah untuk mengakses Panel Admin ({data.ustadzAccounts.length} akun aktif)
            </p>
          </div>
        </div>
      </section>

      {/* Ustadz Account Manager */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h3 className="text-lg font-bold text-emerald-950">
          {editingId ? 'Edit Akun Ustadz' : 'Buat Akun Ustadz Baru'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Akun yang dibuat di sini digunakan oleh Ustadz/Ustadzah untuk masuk ke <strong>Panel Admin Ustadz</strong> (kelola santri, rapor, Ramadhan 2027, informasi &amp; berita, dan profil pengajar).
        </p>

        <form onSubmit={handleSaveUstadzAccount} className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap Ustadz / Ustadzah *
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ustadz Sulhan, S.Pd.I"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Jabatan / Bidang (Opsional)
              </label>
              <input
                type="text"
                value={bidang}
                onChange={(e) => setBidang(e.target.value)}
                placeholder="Contoh: Guru Tahfidz / Admin PPDB"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                ID Login / Username *
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: ustsulhan"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kata Sandi (min. 6 karakter) *
              </label>
              <input
                type="text"
                required
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="Buat kata sandi yang kuat"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Simpan Perubahan Akun' : 'Buat Akun Ustadz'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetAccountForm}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* Account List */}
        <div className="mt-6">
          <h4 className="mb-3 text-sm font-bold text-slate-800">
            Daftar Akun Ustadz Terdaftar ({data.ustadzAccounts.length})
          </h4>
          {data.ustadzAccounts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Belum ada akun Ustadz yang dibuat. Buat akun pertama di formulir atas agar Ustadz/Ustadzah dapat login ke Panel Admin.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {data.ustadzAccounts.map((acc) => {
                const shown = Boolean(revealedIds[acc.id]);
                return (
                  <div
                    key={acc.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-emerald-950">{acc.nama}</p>
                      <p className="text-xs text-slate-600">
                        {acc.bidang ? `${acc.bidang} · ` : ''}Dibuat {acc.createdAt}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="font-mono text-slate-800">
                          ID: <strong>{acc.username}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-slate-800">
                          Sandi: <strong>{shown ? acc.pass : '••••••••'}</strong>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))
                            }
                            aria-label={shown ? 'Sembunyikan sandi' : 'Lihat sandi'}
                            className="rounded p-0.5 text-slate-500 hover:text-slate-900"
                          >
                            {shown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(acc.id);
                          setNama(acc.nama);
                          setUsername(acc.username);
                          setPass(acc.pass);
                          setBidang(acc.bidang || '');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(acc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Change Super Admin Credentials */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-amber-600" />
          <h3 className="text-lg font-bold text-slate-900">Ubah Kredensial Super Admin</h3>
        </div>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Demi keamanan rilis publik, segera ganti ID atau kata sandi bawaan Super Admin.
        </p>

        <form onSubmit={handleUpdateSuperAdminCreds} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">ID Super Admin</label>
            <input
              type="text"
              required
              value={newSaUser}
              onChange={(e) => setNewSaUser(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Kata Sandi Baru</label>
            <input
              type="password"
              value={newSaPass}
              onChange={(e) => setNewSaPass(e.target.value)}
              placeholder="Kosongkan jika tetap"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Konfirmasi Sandi Baru</label>
            <input
              type="password"
              value={newSaPassConfirm}
              onChange={(e) => setNewSaPassConfirm(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-4 py-2 text-sm font-bold text-amber-300 transition hover:bg-neutral-800"
            >
              <Save className="h-4 w-4" />
              Simpan Kredensial Super Admin
            </button>
          </div>
        </form>
      </section>

      {/* Backup & Restore JSON */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <Database className="h-5 w-5 text-emerald-700" />
          <h3 className="text-lg font-bold text-slate-900">Backup &amp; Pemulihan Data (JSON)</h3>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Gunakan <strong>Backup Penuh</strong> untuk arsip atau pindah perangkat (termasuk akun Ustadz, PPDB, dan pengaturan). Gunakan <strong>File Sinkron Wali</strong> untuk dibagikan ke HP wali santri tanpa menyertakan akun Ustadz maupun data PPDB.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              exportDataJson(data, 'full');
              onToast('success', 'File backup penuh JSON berhasil diunduh.');
            }}
            className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-emerald-800 sm:w-auto"
          >
            <Download className="h-4 w-4 shrink-0" />
            Ekspor Backup Penuh (JSON)
          </button>

          <button
            type="button"
            onClick={() => {
              exportDataJson(data, 'public');
              onToast('success', 'File sinkronisasi wali JSON berhasil diunduh.');
            }}
            className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2.5 text-center text-sm font-bold text-neutral-950 transition hover:bg-amber-300 sm:w-auto"
          >
            <Download className="h-4 w-4 shrink-0" />
            Ekspor Sinkron Wali (JSON)
          </button>

          <label className="inline-flex w-full max-w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto">
            <Upload className="h-4 w-4 shrink-0" />
            Impor Backup JSON
            <input type="file" accept="application/json,.json" onChange={handleImportFile} className="sr-only" />
          </label>

          <button
            type="button"
            disabled={downloadingHtml}
            onClick={handleDownloadHtmlFile}
            className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-950 px-4 py-2.5 text-center text-sm font-bold text-amber-300 transition hover:bg-neutral-800 disabled:opacity-60 sm:w-auto"
          >
            <FileCode2 className="h-4 w-4 shrink-0" />
            {downloadingHtml ? 'Menyiapkan HTML...' : 'Unduh File HTML'}
          </button>
        </div>
      </section>

      <JsonBackupModal
        backup={pendingBackup}
        allowAuthOverwrite={true}
        onCancel={() => setPendingBackup(null)}
        onConfirm={handleConfirmImport}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={`Hapus akun Ustadz "${confirmTarget?.nama || ''}"?`}
        description="Akun ini tidak lagi dapat digunakan untuk masuk ke Panel Admin Ustadz."
        confirmLabel="Hapus Akun"
        destructive
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (!confirmTarget) return;
          const target = confirmTarget;
          setConfirmTarget(null);
          onUpdateData(
            (prev) => ({
              ...prev,
              ustadzAccounts: prev.ustadzAccounts.filter((a) => a.id !== target.id),
            }),
            `Akun "${target.nama}" berhasil dihapus.`
          );
          if (editingId === target.id) resetAccountForm();
        }}
      />
    </div>
  );
}
