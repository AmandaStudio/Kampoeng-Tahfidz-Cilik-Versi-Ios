import { ArrowLeft, CheckCircle2, ExternalLink, GraduationCap, UserPlus } from 'lucide-react';
import { KONTAK_PENDAFTARAN, buildWhatsAppPpdbUrl } from '../lib/storage';

interface ProgramPendidikanViewProps {
  onBack: () => void;
  onOpenPpdb: () => void;
}

interface ProgramItem {
  id: string;
  title: string;
  badge: string;
  summary: string;
  highlights: string[];
  accentClass: string;
  badgeClass: string;
  checkClass: string;
}

const PROGRAMS: ProgramItem[] = [
  {
    id: 'sdit-reguler',
    title: 'Program SDIT Reguler',
    badge: 'Sekolah Dasar Islam Terpadu',
    summary:
      'Pendidikan dasar full-day terpadu yang memadukan kurikulum nasional dengan pembinaan adab Islami, tahsin, dan hafalan Al-Qur’an harian (santri pulang setiap hari).',
    highlights: [
      'Kurikulum akademik SD terpadu dengan pembiasaan ibadah harian',
      'Halaqah tahsin & setoran hafalan Al-Qur’an rutin bersama pembimbing',
      'Pembinaan akhlak, adab kepada orang tua, dan kemandirian anak',
      'Laporan perkembangan hafalan dan buku penghubung wali santri',
    ],
    accentClass: 'border-amber-400 bg-gradient-to-br from-amber-50 via-yellow-50 to-white',
    badgeClass: 'bg-neutral-950 text-amber-300',
    checkClass: 'text-emerald-700',
  },
  {
    id: 'sdit-boarding',
    title: 'SDIT Boarding School',
    badge: 'Sekolah Dasar Berasrama',
    summary:
      'Program pendidikan dasar berasrama (mukim) bagi ananda yang ingin fokus menghafal Al-Qur’an dalam lingkungan pondok yang terarah, nyaman, dan penuh pendampingan.',
    highlights: [
      'Belajar akademik SDIT terintegrasi dengan program asrama santri',
      'Target tahfidz dan muraja’ah terstruktur pagi, sore, dan malam',
      'Pengasuhan intensif pembentukan adab, shalat berjamaah, dan disiplin',
      'Pemantauan perkembangan santri berkala bersama orang tua/wali',
    ],
    accentClass: 'border-emerald-700 bg-gradient-to-br from-emerald-950 via-emerald-900 to-neutral-950 text-white',
    badgeClass: 'bg-amber-400 text-neutral-950',
    checkClass: 'text-amber-300',
  },
  {
    id: 'sltp-boarding',
    title: 'SLTP Boarding School',
    badge: 'SMP Berasrama',
    summary:
      'Jenjang lanjutan berasrama yang membina generasi remaja berilmu, berakhlak mulia, serta kuat dalam hafalan Al-Qur’an dan dasar-dasar ilmu keislaman.',
    highlights: [
      'Pembelajaran jenjang SLTP terpadu dalam lingkungan pesantren',
      'Penguatan tahfidz Al-Qur’an, tahsin bersanad, dan kajian kitab dasar',
      'Pembinaan kepemimpinan, bahasa, dan kemandirian hidup berasrama',
      'Pendampingan ibadah harian dan penguatan karakter Islami remaja',
    ],
    accentClass: 'border-amber-500/60 bg-gradient-to-br from-neutral-950 via-stone-900 to-amber-950 text-white',
    badgeClass: 'bg-emerald-600 text-white',
    checkClass: 'text-amber-300',
  },
  {
    id: 'takhassus-tahfidz',
    title: 'Takhassus Tahfidz',
    badge: 'Program Fokus Hafalan',
    summary:
      'Program khusus (takhassus) yang difokuskan penuh pada akselerasi hafalan Al-Qur’an, pemantapan muraja’ah, serta pendalaman kualitas bacaan (tahsin dan tajwid).',
    highlights: [
      'Waktu belajar terfokus pada ziyadah (hafalan baru) dan muraja’ah',
      'Bimbingan intensif makharijul huruf, shifatul huruf, dan tajwid',
      'Evaluasi hafalan berkala dan tasmi’ sebagai tolok ukur kemutqinan',
      'Pembinaan adab penghafal Al-Qur’an di bawah bimbingan asatidz',
    ],
    accentClass: 'border-amber-300 bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-neutral-950',
    badgeClass: 'bg-neutral-950 text-amber-300',
    checkClass: 'text-neutral-950',
  },
];

export function ProgramPendidikanView({ onBack, onOpenPpdb }: ProgramPendidikanViewProps) {
  return (
    <div className="w-full min-w-0 max-w-full space-y-6 pb-8">
      <button
        type="button"
        onClick={onBack}
        className="btn-back-beranda inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" />
        Kembali ke Beranda
      </button>

      {/* Luxury Gold Hero */}
      <section className="gold-luxury-card overflow-hidden rounded-2xl border-2 border-amber-200 p-6 text-neutral-950 shadow-lg sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-950 px-3 py-1 text-xs font-bold text-amber-300">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              Unit Pendidikan Kampoeng Tahfidz Cilik
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              Pilihan Program Pendidikan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-900/90 sm:text-base">
              Pondok Pesantren &amp; SDIT Kampoeng Tahfidz Cilik membuka 4 pilihan program unggulan untuk membentuk generasi penghafal Al-Qur’an yang beradab dan berprestasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPpdb}
            className="inline-flex w-full max-w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-center text-sm font-bold text-amber-300 shadow-md transition hover:bg-neutral-800 sm:w-auto"
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            Daftar PPDB Sekarang
          </button>
        </div>

        {/* Quick 4-item checklist overview */}
        <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-neutral-950/15 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAMS.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-lg bg-white/55 px-3 py-2 text-xs font-bold text-neutral-950 shadow-2xs"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-800" />
              <span className="min-w-0 break-words">{p.title}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Detailed Cards for the 4 Programs */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {PROGRAMS.map((program) => {
          const isDark = program.id === 'sdit-boarding' || program.id === 'sltp-boarding';
          return (
            <article
              key={program.id}
              className={`flex h-full flex-col rounded-2xl border p-6 shadow-sm ${program.accentClass}`}
            >
              <span
                className={`inline-block w-fit rounded-md px-2.5 py-1 text-xs font-bold ${program.badgeClass}`}
              >
                {program.badge}
              </span>
              <h3 className="mt-3 text-xl font-extrabold">{program.title}</h3>
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  isDark ? 'text-stone-200' : 'text-neutral-800'
                }`}
              >
                {program.summary}
              </p>

              <ul className="mt-4 flex-1 space-y-2.5">
                {program.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm leading-snug">
                    <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${program.checkClass}`} />
                    <span className={isDark ? 'text-stone-100' : 'text-neutral-900'}>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-current/15">
                <button
                  type="button"
                  onClick={onOpenPpdb}
                  className={`inline-flex w-full max-w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center text-sm font-bold transition ${
                    isDark
                      ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300'
                      : 'bg-neutral-950 text-amber-300 hover:bg-neutral-800'
                  }`}
                >
                  <UserPlus className="h-4 w-4 shrink-0" />
                  Daftar {program.title}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Consultation & Contact Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-base font-bold text-emerald-950">
          Informasi Biaya, Kuota &amp; Konsultasi Program
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Untuk informasi rincian biaya pendidikan, jadwal masuk, dan survei lokasi, silakan hubungi kontak resmi pendaftaran berikut:
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          {KONTAK_PENDAFTARAN.map((c) => (
            <a
              key={c.wa}
              href={buildWhatsAppPpdbUrl(
                c.wa,
                "Assalamu'alaikum Admin Kampoeng Tahfidz Cilik, saya ingin menanyakan informasi program pendidikan (SDIT Reguler / SDIT Boarding / SLTP Boarding / Takhassus Tahfidz)."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full max-w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-emerald-800 sm:w-auto"
            >
              <span className="min-w-0 break-words">
                {c.label} ({c.display})
              </span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
