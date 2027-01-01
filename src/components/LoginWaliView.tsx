import { FormEvent, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Santri, ToastKind } from '../types';

interface LoginWaliViewProps {
  santriMap: Record<string, Santri>;
  onBack: () => void;
  onLoginSuccess: (nis: string) => void;
  onResetPassword: (nis: string, newPass: string) => void;
  onToast: (kind: ToastKind, text: string) => void;
}

export function LoginWaliView({
  santriMap,
  onBack,
  onLoginSuccess,
  onResetPassword,
  onToast,
}: LoginWaliViewProps) {
  const [nis, setNis] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [showReset, setShowReset] = useState(false);
  const [resetNis, setResetNis] = useState('');
  const [resetNama, setResetNama] = useState('');
  const [resetPassBaru, setResetPassBaru] = useState('');

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    const cleanNis = nis.trim();
    const cleanPass = pass.trim();
    if (!cleanNis || !cleanPass) {
      onToast('error', 'Nomor NIS dan kata sandi wajib diisi.');
      return;
    }
    const santri = santriMap[cleanNis];
    if (santri && santri.pass === cleanPass) {
      onLoginSuccess(cleanNis);
    } else {
      onToast('error', 'NIS atau kata sandi salah. Silakan periksa kembali data login Anda.');
    }
  }

  function handleResetSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanNis = resetNis.trim();
    const cleanNama = resetNama.trim().toLowerCase();
    const cleanPassBaru = resetPassBaru.trim();
    const santri = santriMap[cleanNis];

    if (!santri || santri.nama.trim().toLowerCase() !== cleanNama) {
      onToast('error', 'Verifikasi gagal. Pastikan NIS dan nama lengkap santri sesuai data pendaftaran.');
      return;
    }
    if (cleanPassBaru.length < 4) {
      onToast('error', 'Kata sandi baru minimal 4 karakter.');
      return;
    }

    onResetPassword(cleanNis, cleanPassBaru);
    setResetNis('');
    setResetNama('');
    setResetPassBaru('');
    setShowReset(false);
    setNis(cleanNis);
    setPass('');
  }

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

      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-emerald-700" />
          <h2 className="text-xl font-bold text-emerald-900">Login Wali Santri</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Masukkan <strong>Nomor Induk Santri (NIS)</strong> dan kata sandi untuk melihat Rapor Tahfidz, absensi, status infaq, dan buku penghubung ananda.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="loginNis" className="mb-1 block text-sm font-semibold text-slate-700">
                  User ID (Nomor NIS Santri)
                </label>
                <input
                  id="loginNis"
                  type="text"
                  autoComplete="username"
                  value={nis}
                  onChange={(e) => setNis(e.target.value)}
                  placeholder="Masukkan nomor NIS"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="loginPass" className="mb-1 block text-sm font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="loginPass"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-11 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 sm:w-auto"
              >
                Masuk ke Portal Santri
              </button>
            </form>

            <p className="mt-4 text-sm text-slate-600">
              Lupa kata sandi?{' '}
              <button
                type="button"
                onClick={() => setShowReset((v) => !v)}
                className="font-semibold text-emerald-700 hover:underline"
              >
                {showReset ? 'Tutup formulir reset' : 'Reset di sini'}
              </button>
            </p>

            {showReset && (
              <form
                onSubmit={handleResetSubmit}
                className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <h3 className="text-sm font-bold text-slate-900">Reset Kata Sandi Wali Santri</h3>
                <div>
                  <label htmlFor="resetNis" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nomor Induk Santri (NIS)
                  </label>
                  <input
                    id="resetNis"
                    type="text"
                    value={resetNis}
                    onChange={(e) => setResetNis(e.target.value)}
                    placeholder="Nomor NIS"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="resetNama" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Lengkap Santri (Verifikasi)
                  </label>
                  <input
                    id="resetNama"
                    type="text"
                    value={resetNama}
                    onChange={(e) => setResetNama(e.target.value)}
                    placeholder="Sesuai data pendaftaran"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="resetPassBaru" className="mb-1 block text-xs font-semibold text-slate-700">
                    Kata Sandi Baru (min. 4 karakter)
                  </label>
                  <input
                    id="resetPassBaru"
                    type="password"
                    value={resetPassBaru}
                    onChange={(e) => setResetPassBaru(e.target.value)}
                    placeholder="Kata sandi baru"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                >
                  Simpan Kata Sandi Baru
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-950">
            <h3 className="font-bold text-emerald-900">Informasi Akses Wali Santri</h3>
            <p className="mt-2 leading-relaxed text-emerald-900/90">
              Nomor Induk Santri (NIS) dan kata sandi diberikan resmi oleh Ustadz/Ustadzah pembimbing setelah pendaftaran santri selesai diverifikasi.
            </p>
            <div className="mt-4 space-y-2 rounded-lg border border-emerald-200 bg-white p-4 text-xs text-slate-700">
              <p className="font-semibold text-emerald-900">Melalui portal ini, Wali Santri dapat memantau:</p>
              <ul className="list-disc space-y-1 pl-4">
                <li>Rapor capaian hafalan Al-Qur’an &amp; nilai tahsin</li>
                <li>Rekap absensi dan pembiasaan adab halaqah</li>
                <li>Riwayat status infaq pendidikan bulanan</li>
                <li>Pesan dan arahan di Buku Penghubung</li>
              </ul>
            </div>
            <p className="mt-4 text-xs text-emerald-800">
              Belum memiliki NIS atau mengalami kendala masuk? Silakan hubungi Ustadz/Ustadzah pembimbing ananda.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
