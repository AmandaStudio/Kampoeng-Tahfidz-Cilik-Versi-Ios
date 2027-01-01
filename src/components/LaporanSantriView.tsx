import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  CreditCard,
  Lock,
  MessageSquareText,
  Printer,
} from 'lucide-react';
import {
  DEFAULT_AVATAR,
  DEFAULT_LOGO,
  LOGO_FALLBACK_SVG,
  formatTanggalIndonesia,
  getCatatanTahsin,
  hitungPredikat,
} from '../lib/storage';
import { AppSettings, CatatanItem, LaporanTab, Santri, TahsinScores } from '../types';

interface LaporanSantriViewProps {
  santri: Santri;
  activeTab: LaporanTab;
  logoYayasan?: string;
  settings: AppSettings;
  onBack: () => void;
  onTabChange: (tab: LaporanTab) => void;
}

function CatatanList({ items, emptyText }: { items: CatatanItem[]; emptyText: string }) {
  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
        {emptyText}
      </div>
    );
  }
  return (
    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {items.map((item) => (
        <article key={item.id} className="p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900">{item.judul}</h4>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {item.status && (
                <span
                  className={`font-semibold ${
                    item.status === 'Lunas'
                      ? 'text-emerald-700'
                      : item.status === 'Belum Lunas'
                        ? 'text-amber-700'
                        : 'text-slate-600'
                  }`}
                >
                  {item.status}
                </span>
              )}
              {item.status && item.tanggal && <span aria-hidden="true">·</span>}
              {item.tanggal && <span>{item.tanggal}</span>}
            </div>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">{item.detail}</p>
        </article>
      ))}
    </div>
  );
}

export function LaporanSantriView({
  santri,
  activeTab,
  logoYayasan,
  settings,
  onBack,
  onTabChange,
}: LaporanSantriViewProps) {
  const fotoSantri = santri.foto || DEFAULT_AVATAR;
  const logoKop = logoYayasan || DEFAULT_LOGO;

  const totalHafalan = santri.hafalan.reduce((sum, h) => sum + Number(h.nilai || 0), 0);
  const rataHafalan = santri.hafalan.length > 0 ? totalHafalan / santri.hafalan.length : 0;

  const tahsinRows: Array<{ key: keyof TahsinScores; label: string; nilai: number }> = [
    { key: 'makhraj', label: 'Makharijul Huruf (Tempat keluar huruf)', nilai: santri.tahsin.makhraj },
    { key: 'shifat', label: 'Shifatul Huruf (Sifat-sifat huruf)', nilai: santri.tahsin.shifat },
    { key: 'tajwid', label: 'Ahkamul Tajwid (Hukum bacaan & mad)', nilai: santri.tahsin.tajwid },
    { key: 'fashahah', label: 'Fashahah & Kelancaran (Tempo tartil)', nilai: santri.tahsin.fashahah },
  ];
  const rataTahsin = tahsinRows.reduce((sum, r) => sum + Number(r.nilai || 0), 0) / tahsinRows.length;

  const tabs: Array<{ id: LaporanTab; label: string; icon: typeof BookOpen }> = [
    { id: 'rapor', label: 'Rapor Tahfidz', icon: BookOpen },
    { id: 'absensi', label: 'Absensi & Adab', icon: CheckSquare },
    { id: 'infaq', label: 'Status Infaq', icon: CreditCard },
    { id: 'penghubung', label: 'Buku Penghubung', icon: MessageSquareText },
  ];

  const tanggalCetak = santri.tanggalRapor?.trim() || formatTanggalIndonesia();

  return (
    <div>
      {/* Controls bar (hidden on print) */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-back-beranda inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Kembali ke Beranda
        </button>

        {activeTab === 'rapor' && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Printer className="h-4 w-4" />
            Cetak / Simpan PDF
          </button>
        )}
      </div>

      {/* Student Identity Hero Card (hidden on print) */}
      <section className="no-print mb-5 flex flex-col items-start gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 sm:flex-row sm:items-center">
        <img
          src={fotoSantri}
          alt={`Foto ${santri.nama}`}
          referrerPolicy="no-referrer"
          className="h-18 w-18 shrink-0 rounded-full border-2 border-emerald-700 bg-white object-cover"
          onError={(e) => {
            e.currentTarget.src = DEFAULT_AVATAR;
          }}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-emerald-800">Kartu Akademik Santri</p>
          <h2 className="truncate text-lg font-extrabold text-slate-900">{santri.nama}</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            <span className="font-mono tabular-nums">NIS {santri.nis}</span> · {santri.kelas} · Pembimbing:{' '}
            {santri.pembimbing}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
            <Lock className="h-3 w-3" />
            Foto profil dikelola resmi oleh Ustadz/Guru Pembimbing
          </p>
        </div>
      </section>

      {/* Segmented Tab Controls (hidden on print) */}
      <div
        role="tablist"
        aria-label="Menu laporan santri"
        className="no-print mb-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(t.id)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
                isActive
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: RAPOR TAHFIDZ (Clean multi-page A4 print layout) */}
      {activeTab === 'rapor' && (
        <article className="print-only-clean rounded-2xl border-2 border-teal-800 bg-white p-5 sm:p-8">
          {/* Kop Lembaga */}
          <header className="flex flex-col items-center justify-center gap-3 border-b-4 border-double border-teal-800 pb-4 text-center sm:flex-row sm:gap-5">
            <div className="shrink-0 rounded-xl border border-amber-500/40 bg-black p-1">
              <img
                src={logoKop}
                alt="Logo Kampoeng Tahfidz Cilik"
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-lg bg-black object-contain"
                onError={(e) => {
                  e.currentTarget.src = LOGO_FALLBACK_SVG;
                }}
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-wide text-slate-600">
                PONDOK PESANTREN &amp; SDIT KAMPOENG TAHFIDZ CILIK
              </p>
              <h3 className="mt-0.5 text-lg font-extrabold text-teal-900 sm:text-xl">
                Laporan Hasil Capaian Tahfidzul Qur’an
              </h3>
              <p className="mt-0.5 text-xs font-medium text-slate-700">
                SDIT Kampoeng Tahfidz Cilik · NPSN <span className="font-mono tabular-nums">{settings.npsn}</span>
              </p>
              <p className="mt-0.5 text-xs text-slate-600">{settings.alamatYayasan}</p>
            </div>
          </header>

          {/* Identitas Santri + Pas Foto */}
          <div className="mt-5 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-start">
            <div className="grid w-full grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div className="flex gap-2">
                <span className="w-32 shrink-0 font-semibold text-slate-700">Nama Santri</span>
                <span className="text-slate-900">: {santri.nama}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-32 shrink-0 font-semibold text-slate-700">Semester</span>
                <span className="text-slate-900">: {santri.semester}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-32 shrink-0 font-semibold text-slate-700">Nomor Induk</span>
                <span className="font-mono tabular-nums text-slate-900">: {santri.nis}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-32 shrink-0 font-semibold text-slate-700">Pembimbing</span>
                <span className="text-slate-900">: {santri.pembimbing}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-32 shrink-0 font-semibold text-slate-700">Kelas / Jenjang</span>
                <span className="text-slate-900">: {santri.kelas}</span>
              </div>
              <div className="flex gap-2">
                <span className="w-32 shrink-0 font-semibold text-slate-700">Orang Tua/Wali</span>
                <span className="text-slate-900">: {santri.wali}</span>
              </div>
            </div>

            <img
              src={fotoSantri}
              alt={`Pas foto ${santri.nama}`}
              referrerPolicy="no-referrer"
              className="h-24 w-20 shrink-0 rounded-md border border-teal-800 bg-slate-50 object-cover"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
            />
          </div>

          {/* A. Hafalan */}
          <section className="mt-6">
            <h4 className="mb-2 text-sm font-bold text-teal-900">
              A. Capaian Setoran Hafalan (Tahfidz Al-Qur’an)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-50 text-teal-950">
                    <th className="w-10 border border-slate-400 px-2.5 py-2 text-center font-semibold">No</th>
                    <th className="w-20 border border-slate-400 px-2.5 py-2 text-center font-semibold">Juz</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left font-semibold">Nama Surat</th>
                    <th className="w-24 border border-slate-400 px-2.5 py-2 text-center font-semibold">Ayat</th>
                    <th className="w-16 border border-slate-400 px-2.5 py-2 text-center font-semibold">Nilai</th>
                    <th className="w-32 border border-slate-400 px-2.5 py-2 text-center font-semibold">Predikat</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left font-semibold">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {santri.hafalan.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="border border-slate-400 px-3 py-4 text-center text-slate-500">
                        Belum ada data setoran hafalan yang tercatat pada semester ini.
                      </td>
                    </tr>
                  ) : (
                    santri.hafalan.map((h, idx) => (
                      <tr key={h.id}>
                        <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-400 px-2.5 py-2 text-center">{h.juz}</td>
                        <td className="border border-slate-400 px-2.5 py-2 font-semibold text-slate-900">
                          {h.surat}
                        </td>
                        <td className="border border-slate-400 px-2.5 py-2 text-center tabular-nums">{h.ayat || '-'}</td>
                        <td className="border border-slate-400 px-2.5 py-2 text-center font-mono font-bold tabular-nums">
                          {h.nilai}
                        </td>
                        <td className="border border-slate-400 px-2.5 py-2 text-center">
                          {hitungPredikat(h.nilai)}
                        </td>
                        <td className="border border-slate-400 px-2.5 py-2 text-slate-700">{h.ket || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold text-slate-900">
                    <td colSpan={4} className="border border-slate-400 px-2.5 py-2 text-right">
                      Rata-Rata Nilai Tahfidz & Predikat Akhir:
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                      {santri.hafalan.length > 0 ? rataHafalan.toFixed(2) : '-'}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center">
                      {santri.hafalan.length > 0 ? hitungPredikat(rataHafalan) : '-'}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 tabular-nums">
                      Total: {santri.hafalan.length} Setoran
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* B. Tahsin & Tajwid */}
          <section className="mt-6 print-avoid-break">
            <h4 className="mb-2 text-sm font-bold text-teal-900">
              B. Penilaian Kualitas Bacaan (Tahsin & Tajwid)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-50 text-teal-950">
                    <th className="w-10 border border-slate-400 px-2.5 py-2 text-center font-semibold">No</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left font-semibold">Aspek Penilaian</th>
                    <th className="w-16 border border-slate-400 px-2.5 py-2 text-center font-semibold">Nilai</th>
                    <th className="w-32 border border-slate-400 px-2.5 py-2 text-center font-semibold">Predikat</th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left font-semibold">Catatan Evaluasi</th>
                  </tr>
                </thead>
                <tbody>
                  {tahsinRows.map((row, idx) => (
                    <tr key={row.key}>
                      <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-400 px-2.5 py-2 text-slate-900">{row.label}</td>
                      <td className="border border-slate-400 px-2.5 py-2 text-center font-mono font-bold tabular-nums">
                        {row.nilai}
                      </td>
                      <td className="border border-slate-400 px-2.5 py-2 text-center">
                        {hitungPredikat(row.nilai)}
                      </td>
                      <td className="border border-slate-400 px-2.5 py-2 text-slate-700">
                        {getCatatanTahsin(row.key, row.nilai, santri.tahsinNotes?.[row.key])}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold text-slate-900">
                    <td colSpan={2} className="border border-slate-400 px-2.5 py-2 text-right">
                      Rata-Rata Nilai Tahsin:
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                      {rataTahsin.toFixed(2)}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center">
                      {hitungPredikat(rataTahsin)}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-xs font-normal text-slate-600">
                      Evaluasi otomatis menyesuaikan nilai aspek.
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* C. Kehadiran & Adab */}
          <section className="mt-6 print-avoid-break">
            <h4 className="mb-2 text-sm font-bold text-teal-900">
              C. Rekapitulasi Kehadiran & Penilaian Adab Halaqah
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-50 text-teal-950">
                    <th className="w-24 border border-slate-400 px-2.5 py-2 text-center font-semibold">Hadir</th>
                    <th className="w-16 border border-slate-400 px-2.5 py-2 text-center font-semibold">Sakit</th>
                    <th className="w-16 border border-slate-400 px-2.5 py-2 text-center font-semibold">Izin</th>
                    <th className="w-16 border border-slate-400 px-2.5 py-2 text-center font-semibold">Alpha</th>
                    <th className="w-36 border border-slate-400 px-2.5 py-2 text-center font-semibold">
                      Adab & Sikap
                    </th>
                    <th className="border border-slate-400 px-2.5 py-2 text-left font-semibold">
                      Keterangan Sikap
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-mono font-bold tabular-nums">
                      {santri.kehadiran.hadir} Hari
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                      {santri.kehadiran.sakit}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                      {santri.kehadiran.izin}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-mono tabular-nums">
                      {santri.kehadiran.alpha}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center font-bold text-slate-900">
                      {santri.kehadiran.adab}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-slate-700">
                      {santri.kehadiran.ketSikap}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* D. Saran Ustadz */}
          <section className="mt-6 print-avoid-break">
            <h4 className="mb-2 text-sm font-bold text-teal-900">
              D. Saran & Motivasi Ustadz/Ustadzah Pembimbing
            </h4>
            <div className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-800 italic">
              “{santri.saran || "Terus semangat menghafal dan muraja'ah Al-Qur'an bersama ayah dan bunda di rumah."}”
            </div>
          </section>

          {/* Legend */}
          <p className="mt-4 text-xs text-slate-600">
            <strong>Keterangan Predikat:</strong>{' '}
            <span className="tabular-nums">90–100</span> = <em>Mumtaz</em> (Istimewa) ·{' '}
            <span className="tabular-nums">80–89</span> = <em>Jayyid Jiddan</em> (Sangat Baik) ·{' '}
            <span className="tabular-nums">70–79</span> = <em>Jayyid</em> (Baik) ·{' '}
            <span className="tabular-nums">&lt; 70</span> = <em>Maqbul</em> (Cukup)
          </p>

          {/* Signatures */}
          <div className="mt-8 grid grid-cols-1 gap-8 text-center text-xs text-slate-800 sm:grid-cols-3 print-avoid-break">
            <div>
              <p>Mengetahui,</p>
              <p>Orang Tua / Wali Santri</p>
              <div className="h-14" />
              <p className="font-bold underline decoration-slate-400 underline-offset-4">
                {santri.wali}
              </p>
            </div>
            <div>
              <p>Depok, {tanggalCetak}</p>
              <p>Ustadz/Ustadzah Pembimbing</p>
              <div className="h-14" />
              <p className="font-bold underline decoration-slate-400 underline-offset-4">
                {santri.pembimbing}
              </p>
            </div>
            <div>
              <p>Mengetahui,</p>
              <p>Kepala Sekolah / Pimpinan Lembaga</p>
              <div className="h-14" />
              <p className="font-bold underline decoration-slate-400 underline-offset-4">
                {settings.pimpinanYayasan}
              </p>
            </div>
          </div>
        </article>
      )}

      {/* TAB 2: ABSENSI */}
      {activeTab === 'absensi' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-emerald-900">Jurnal Absensi & Ibadah Harian</h3>
          <p className="mt-1 mb-4 text-sm text-slate-600">
            Catatan kehadiran dan pembiasaan ibadah harian ananda {santri.nama}.
          </p>
          <CatatanList
            items={santri.absensi}
            emptyText="Belum ada catatan absensi tambahan dari pembimbing."
          />
        </section>
      )}

      {/* TAB 3: INFAQ */}
      {activeTab === 'infaq' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-emerald-900">Status Administrasi Infaq / SPP Bulanan</h3>
          <p className="mt-1 mb-4 text-sm text-slate-600">
            Riwayat konfirmasi pembayaran infaq pendidikan ananda {santri.nama}.
          </p>
          <CatatanList
            items={santri.infaq}
            emptyText="Belum ada catatan administrasi infaq yang ditambahkan."
          />
        </section>
      )}

      {/* TAB 4: BUKU PENGHUBUNG */}
      {activeTab === 'penghubung' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-emerald-900">Buku Penghubung & Catatan Ustadz</h3>
          <p className="mt-1 mb-4 text-sm text-slate-600">
            Pesan evaluasi, apresiasi, dan arahan muraja’ah rumah dari ustadz/ustadzah.
          </p>
          <CatatanList
            items={santri.penghubung}
            emptyText="Belum ada catatan pada buku penghubung saat ini."
          />
        </section>
      )}
    </div>
  );
}
