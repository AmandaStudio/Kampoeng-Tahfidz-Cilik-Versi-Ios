import { FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, ExternalLink, Send } from 'lucide-react';
import {
  KONTAK_PENDAFTARAN,
  PPDB_JENJANG_OPTIONS,
  buildPpdbMessage,
  buildWhatsAppPpdbUrl,
  createId,
  formatTanggalIndonesia,
} from '../lib/storage';
import { AppSettings, PpdbEntry, ToastKind } from '../types';

interface PpdbViewProps {
  settings: AppSettings;
  onBack: () => void;
  onSavePpdb: (entry: PpdbEntry) => void;
  onToast: (kind: ToastKind, text: string) => void;
}

export function PpdbView({ settings, onBack, onSavePpdb, onToast }: PpdbViewProps) {
  const [nama, setNama] = useState('');
  const [usia, setUsia] = useState('');
  const [jenjang, setJenjang] = useState<string>(PPDB_JENJANG_OPTIONS[0]);
  const [wali, setWali] = useState('');
  const [telepon, setTelepon] = useState('');
  const [alamat, setAlamat] = useState('');
  const [catatan, setCatatan] = useState('');
  const [submitted, setSubmitted] = useState<{ message: string; entry: PpdbEntry } | null>(
    null
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanWali = wali.trim();
    const cleanUsia = usia.trim();
    const cleanTelp = telepon.trim();

    if (!cleanNama || !cleanWali) {
      onToast('error', 'Mohon lengkapi nama calon santri dan nama orang tua/wali.');
      return;
    }
    if (cleanUsia && (Number(cleanUsia) < 3 || Number(cleanUsia) > 18)) {
      onToast('error', 'Mohon masukkan usia calon santri yang valid (3 – 18 tahun).');
      return;
    }
    if (cleanTelp && cleanTelp.replace(/\D/g, '').length < 9) {
      onToast('error', 'Nomor WhatsApp orang tua/wali minimal 9 digit.');
      return;
    }

    const entry: PpdbEntry = {
      id: createId('ppdb'),
      nama: cleanNama,
      usia: cleanUsia,
      jenjang,
      wali: cleanWali,
      telepon: cleanTelp,
      alamat: alamat.trim() || undefined,
      catatan: catatan.trim() || undefined,
      tanggal: formatTanggalIndonesia(),
    };

    const message = buildPpdbMessage(entry);

    onSavePpdb(entry);
    setSubmitted({ message, entry });
    onToast('success', 'Data pendaftaran berhasil dicatat. Silakan kirim ke WhatsApp Ustadz Sulhan atau Ibu Dwy.');
  }

  async function handleCopy() {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(submitted.message);
      onToast('success', 'Pesan pendaftaran disalin ke clipboard.');
    } catch {
      onToast('error', 'Tidak dapat menyalin otomatis. Silakan blok dan salin teks secara manual.');
    }
  }

  function handleResetForm() {
    setSubmitted(null);
    setNama('');
    setUsia('');
    setWali('');
    setTelepon('');
    setAlamat('');
    setCatatan('');
  }

  return (
    <div className="w-full min-w-0 max-w-full">
      <button
        type="button"
        onClick={onBack}
        className="btn-back-beranda mb-5 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" />
        Kembali ke Beranda
      </button>

      <section className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-emerald-900">Formulir Pendaftaran Online (PPDB)</h2>
            <p className="mt-1 text-sm text-slate-600">
              Isi data calon santri di bawah ini untuk dikirimkan ke WhatsApp pengurus &amp; pendaftaran resmi: {KONTAK_PENDAFTARAN[0].label} ({KONTAK_PENDAFTARAN[0].display}) atau {KONTAK_PENDAFTARAN[1].label} ({KONTAK_PENDAFTARAN[1].display}).
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-700">PPDB Dibuka · 2026/2027</span>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div className="w-full">
                <h3 className="text-base font-bold text-emerald-950">
                  Formulir Siap Dikirim ke WhatsApp Pendaftaran
                </h3>
                <p className="mt-1 text-sm text-emerald-900">
                  Data atas nama <strong>{submitted.entry.nama}</strong> telah tersimpan di daftar PPDB lokal. Pilih salah satu kontak pendaftaran resmi di bawah untuk mengirim pesan otomatis.
                </p>

                <pre className="mt-4 max-w-full overflow-x-auto break-words whitespace-pre-wrap rounded-lg border border-emerald-200 bg-white p-4 font-sans text-sm leading-relaxed text-slate-800">
                  {submitted.message}
                </pre>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  {KONTAK_PENDAFTARAN.map((c) => (
                    <a
                      key={c.wa}
                      href={buildWhatsAppPpdbUrl(c.wa, submitted.message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full max-w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-center text-sm font-bold leading-snug text-white transition hover:bg-emerald-800 sm:w-auto"
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span className="min-w-0 break-words">
                        {c.label} ({c.display})
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
                  >
                    <Copy className="h-4 w-4 shrink-0" />
                    Salin Pesan
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="w-full rounded-lg px-3 py-2 text-center text-sm font-semibold text-emerald-800 hover:underline sm:w-auto"
                  >
                    Daftar Santri Lain
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ppdbNama" className="mb-1 block text-sm font-semibold text-slate-700">
                  Nama Lengkap Calon Santri <span className="text-red-600">*</span>
                </label>
                <input
                  id="ppdbNama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Zaidan Al-Farizi"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ppdbUsia" className="mb-1 block text-sm font-semibold text-slate-700">
                  Usia Anak (Tahun)
                </label>
                <input
                  id="ppdbUsia"
                  type="number"
                  min={3}
                  max={18}
                  value={usia}
                  onChange={(e) => setUsia(e.target.value)}
                  placeholder="Contoh: 7"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ppdbJenjang" className="mb-1 block text-sm font-semibold text-slate-700">
                  Pilihan Jenjang / Program
                </label>
                <select
                  id="ppdbJenjang"
                  value={jenjang}
                  onChange={(e) => setJenjang(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                >
                  {PPDB_JENJANG_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="sr-only">NPSN {settings.npsn}</span>
              </div>

              <div>
                <label htmlFor="ppdbWali" className="mb-1 block text-sm font-semibold text-slate-700">
                  Nama Orang Tua / Wali <span className="text-red-600">*</span>
                </label>
                <input
                  id="ppdbWali"
                  type="text"
                  required
                  value={wali}
                  onChange={(e) => setWali(e.target.value)}
                  placeholder="Nama lengkap orang tua/wali"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ppdbTelp" className="mb-1 block text-sm font-semibold text-slate-700">
                  No. WhatsApp Orang Tua / Wali
                </label>
                <input
                  id="ppdbTelp"
                  type="tel"
                  value={telepon}
                  onChange={(e) => setTelepon(e.target.value)}
                  placeholder="Contoh: 0812-3456-7890"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ppdbAlamat" className="mb-1 block text-sm font-semibold text-slate-700">
                  Alamat Domisili (Opsional)
                </label>
                <input
                  id="ppdbAlamat"
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Kelurahan / Kecamatan"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ppdbCatatan" className="mb-1 block text-sm font-semibold text-slate-700">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="ppdbCatatan"
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Misal: Asal TK/SD sebelumnya atau rencana jadwal survei lokasi"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex w-full max-w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-center text-sm font-bold leading-snug text-white transition hover:bg-emerald-800 sm:w-auto sm:px-5"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>Siapkan &amp; Kirim Pendaftaran ke WhatsApp</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
