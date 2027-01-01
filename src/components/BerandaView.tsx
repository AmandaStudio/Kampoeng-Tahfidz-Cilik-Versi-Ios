import {
  BookOpen,
  BookText,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  CreditCard,
  GraduationCap,
  Lock,
  LockOpen,
  LogOut,
  MapPin,
  MessageSquareText,
  Settings2,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { LOGO_FALLBACK_SVG } from '../lib/storage';
import { AppSettings, LaporanTab, PageId, Santri } from '../types';

interface BerandaViewProps {
  currentSantri: Santri | null;
  settings: AppSettings;
  logoSrc: string;
  onNavigate: (page: PageId) => void;
  onOpenSantriTab: (tab: LaporanTab) => void;
  onLogout: () => void;
  onLogoTap: () => void;
}

export function BerandaView({
  currentSantri,
  settings,
  logoSrc,
  onNavigate,
  onOpenSantriTab,
  onLogout,
  onLogoTap,
}: BerandaViewProps) {
  const publicServices: Array<{
    id: PageId;
    title: string;
    desc: string;
    meta: string;
    icon: typeof UserPlus;
    cardClass: string;
    iconClass: string;
    titleClass: string;
    descClass: string;
    metaClass: string;
  }> = [
    {
      id: 'ppdb',
      title: 'Daftar Santri Baru',
      desc: 'Formulir pendaftaran online PPDB terhubung ke WhatsApp admin.',
      meta: 'PPDB Dibuka',
      icon: UserPlus,
      cardClass:
        'border-amber-300 bg-gradient-to-br from-red-700 via-red-600 to-red-900 ring-2 ring-red-400/50 hover:border-amber-200',
      iconClass: 'bg-yellow-400 text-neutral-950 shadow-sm',
      titleClass: 'text-neutral-950',
      descClass: 'text-red-50',
      metaClass: 'text-white',
    },
    {
      id: 'prestasi',
      title: 'Informasi & Berita',
      desc: 'Kegiatan pesantren lengkap 4 foto & 1 slot video (diisi guru).',
      meta: 'Khusus Guru',
      icon: Trophy,
      cardClass:
        'border-amber-500/40 bg-gradient-to-br from-neutral-950 via-neutral-900 to-stone-900 hover:border-amber-400',
      iconClass: 'bg-amber-400/20 text-amber-300',
      titleClass: 'text-white',
      descClass: 'text-stone-300',
      metaClass: 'text-amber-300',
    },
    {
      id: 'program',
      title: 'Jadwal Kegiatan Ramadhan 2027',
      desc: 'Daftar kegiatan, 4 foto dokumentasi, dan kalender bulan Ramadhan.',
      meta: 'Ramadhan 1448 H',
      icon: CalendarDays,
      cardClass:
        'border-emerald-700 bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 hover:border-amber-300',
      iconClass: 'bg-white/15 text-amber-200',
      titleClass: 'text-white',
      descClass: 'text-emerald-100',
      metaClass: 'text-amber-200',
    },
    {
      id: 'profil',
      title: 'Profil & Kontak',
      desc: 'Unit lembaga, profil ustadz/ustadzah, dan kontak pengurus/pendaftaran.',
      meta: 'Depok · Cinere',
      icon: MapPin,
      cardClass:
        'border-emerald-800 bg-gradient-to-br from-emerald-950 via-neutral-900 to-emerald-900 hover:border-amber-400/70',
      iconClass: 'bg-amber-400/20 text-amber-300',
      titleClass: 'text-white',
      descClass: 'text-emerald-100/85',
      metaClass: 'text-amber-300',
    },
    {
      id: 'adzan',
      title: 'Program Pendidikan',
      desc: '4 pilihan program unggulan Kampoeng Tahfidz Cilik.',
      meta: '4 Program',
      icon: GraduationCap,
      cardClass:
        'gold-luxury-card border-2 border-amber-200 shadow-md shadow-amber-900/20 hover:border-yellow-100',
      iconClass: 'bg-neutral-950 text-amber-300 shadow-sm',
      titleClass: 'text-neutral-950',
      descClass: 'text-neutral-900/90',
      metaClass: 'rounded-md bg-neutral-950/90 px-2.5 py-0.5 text-amber-300',
    },
    {
      id: 'surah',
      title: 'Surat Pilihan Al-Qur’an',
      desc: 'Al-Waqi’ah, Yaasiin, Ar-Rahman, dan Al-Kahfi lengkap audio.',
      meta: 'Teks Arab & Arti',
      icon: BookText,
      cardClass:
        'border-amber-700/70 bg-gradient-to-br from-amber-900 via-stone-900 to-neutral-950 hover:border-amber-400',
      iconClass: 'bg-amber-400/20 text-amber-300',
      titleClass: 'text-white',
      descClass: 'text-amber-100/85',
      metaClass: 'text-amber-300',
    },
  ];

  const parentServices: Array<{
    tab: LaporanTab;
    title: string;
    desc: string;
    icon: typeof BookOpen;
    cardClass: string;
    iconClass: string;
    titleClass: string;
    descClass: string;
    lockClass: string;
    openClass: string;
  }> = [
    {
      tab: 'rapor',
      title: 'Rapor Tahfidz',
      desc: 'Capaian hafalan, tahsin, kehadiran, dan saran pembimbing.',
      icon: BookOpen,
      cardClass:
        'border-emerald-700 bg-gradient-to-br from-emerald-700 via-emerald-900 to-neutral-950 hover:border-amber-400',
      iconClass: 'bg-amber-400 text-neutral-950',
      titleClass: 'text-white',
      descClass: 'text-emerald-100/90',
      lockClass: 'text-amber-200',
      openClass: 'text-amber-300',
    },
    {
      tab: 'absensi',
      title: 'Absensi & Adab',
      desc: 'Kehadiran dan jurnal pembiasaan ibadah harian ananda.',
      icon: CheckSquare,
      cardClass:
        'border-amber-400 bg-gradient-to-br from-amber-100 via-amber-200/90 to-yellow-100 hover:border-emerald-700',
      iconClass: 'bg-emerald-900 text-amber-200',
      titleClass: 'text-neutral-950',
      descClass: 'text-neutral-800',
      lockClass: 'text-neutral-800',
      openClass: 'text-emerald-900',
    },
    {
      tab: 'infaq',
      title: 'Status Infaq',
      desc: 'Riwayat administrasi infaq pendidikan bulanan santri.',
      icon: CreditCard,
      cardClass:
        'border-emerald-300 bg-gradient-to-br from-emerald-50 via-emerald-100 to-teal-100 hover:border-emerald-700',
      iconClass: 'bg-neutral-950 text-amber-300',
      titleClass: 'text-emerald-950',
      descClass: 'text-emerald-900/80',
      lockClass: 'text-emerald-900/75',
      openClass: 'text-emerald-800',
    },
    {
      tab: 'penghubung',
      title: 'Buku Penghubung',
      desc: 'Pesan dan arahan khusus dari ustadz/ustadzah pembimbing.',
      icon: MessageSquareText,
      cardClass:
        'border-amber-500/40 bg-gradient-to-br from-neutral-900 via-emerald-950 to-stone-950 hover:border-amber-400',
      iconClass: 'bg-emerald-600 text-white',
      titleClass: 'text-white',
      descClass: 'text-stone-300',
      lockClass: 'text-amber-300/90',
      openClass: 'text-amber-300',
    },
  ];

  return (
    <div className="w-full min-w-0 max-w-full space-y-8 pb-20 sm:pb-16">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-neutral-950 via-emerald-950 to-emerald-900 px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-300">
              Pondok Pesantren &amp; SDIT Kampoeng Tahfidz Cilik · NPSN {settings.npsn}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
              Kampoeng Tahfidz Cilik
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              Portal informasi pesantren, laporan perkembangan hafalan Al-Qur’an, serta buku penghubung resmi antara pembimbing dan wali santri.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {currentSantri ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenSantriTab('rapor')}
                    className="whitespace-nowrap rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-300"
                  >
                    Buka Rapor Ananda
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-300/40 bg-neutral-950/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-950/70"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('loginWali')}
                    className="whitespace-nowrap rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-300"
                  >
                    Login Wali Santri
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('ppdb')}
                    className="whitespace-nowrap rounded-lg border border-amber-300/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Daftar PPDB
                  </button>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogoTap}
            aria-label="Logo Kampoeng Tahfidz Cilik"
            className="flex shrink-0 items-center justify-center rounded-2xl border border-amber-400/50 bg-black p-2.5 shadow-md transition active:scale-95"
          >
            <img
              src={logoSrc}
              alt="Logo Kampoeng Tahfidz Cilik"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = LOGO_FALLBACK_SVG;
              }}
              className="h-24 w-24 rounded-xl bg-black object-contain sm:h-28 sm:w-28"
            />
          </button>
        </div>

        {/* Account Status Footer Line inside Hero */}
        <div className="mt-6 border-t border-emerald-800/80 pt-4 text-xs text-emerald-100 sm:text-sm">
          {currentSantri ? (
            <p>
              Masuk sebagai wali dari <strong className="text-amber-200">{currentSantri.nama}</strong> ·{' '}
              <span className="font-mono tabular-nums">NIS {currentSantri.nis}</span> · {currentSantri.kelas}
            </p>
          ) : (
            <p>
              Mode Pengunjung Umum · Masuk dengan Nomor Induk Santri (NIS) untuk membuka rapor dan catatan pribadi ananda.
            </p>
          )}
        </div>
      </section>

      {/* Public & Worship Services (Balanced 3x2 / 2x3 Grid) */}
      <section aria-labelledby="heading-layanan-publik">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="heading-layanan-publik" className="text-lg font-bold text-slate-900">
            Layanan Umum & Ibadah
          </h2>
          <span className="text-xs text-slate-500">Terbuka untuk umum</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {publicServices.map((item) => {
            const Icon = item.icon;
            const isPpdb = item.id === 'ppdb';
            const isProgram = item.id === 'adzan';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`group flex h-full flex-col items-start rounded-xl border p-5 text-left shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isPpdb ? 'overflow-hidden shadow-lg shadow-red-900/20' : ''
                } ${item.cardClass}`}
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${item.iconClass}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  {isPpdb ? (
                    <span className="ppdb-ribbon-pulse inline-flex items-center rounded-md border border-emerald-200 bg-emerald-500 px-3 py-1 text-xs font-extrabold tracking-wide text-white shadow-sm">
                      {item.meta}
                    </span>
                  ) : (
                    <span className={`text-xs font-semibold ${item.metaClass}`}>{item.meta}</span>
                  )}
                </div>
                {isPpdb ? (
                  <div className="mt-4">
                    <span className="ppdb-ribbon-sway inline-block rounded-md border border-neutral-900/15 bg-yellow-400 px-3.5 py-1.5 text-sm font-extrabold tracking-wide text-neutral-950 shadow-md">
                      {item.title}
                    </span>
                  </div>
                ) : (
                  <h3 className={`mt-4 text-base font-bold ${item.titleClass}`}>
                    {item.title}
                  </h3>
                )}
                {isProgram ? (
                  <ul className="mt-2.5 w-full space-y-1.5 text-xs font-bold text-neutral-950 sm:text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-900" />
                      <span>Program SDIT Reguler</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-900" />
                      <span>SDIT Boarding School</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-900" />
                      <span>SLTP Boarding School</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-900" />
                      <span>Takhassus Tahfidz</span>
                    </li>
                  </ul>
                ) : (
                  <p className={`mt-2 text-sm leading-relaxed ${item.descClass}`}>{item.desc}</p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Private Guardian Portal (Balanced 4x1 / 2x2 Grid) */}
      <section aria-labelledby="heading-portal-wali">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="heading-portal-wali" className="text-lg font-bold text-slate-900">
            Portal Pribadi Wali Santri
          </h2>
          <span className="text-xs text-slate-500">
            {currentSantri ? 'Akses terbuka' : 'Memerlukan login NIS'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {parentServices.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onOpenSantriTab(item.tab)}
                className={`group flex h-full flex-col items-start rounded-xl border p-5 text-left shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${item.cardClass}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${item.iconClass}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      currentSantri ? item.openClass : item.lockClass
                    }`}
                  >
                    {currentSantri ? (
                      <>
                        <LockOpen className="h-3.5 w-3.5" />
                        Terbuka
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Login NIS
                      </>
                    )}
                  </span>
                </div>
                <h3 className={`mt-4 text-base font-bold ${item.titleClass}`}>
                  {item.title}
                </h3>
                <p className={`mt-1 text-sm leading-relaxed ${item.descClass}`}>{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Admin Bar */}
      <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500 sm:text-sm">
          Pengelolaan akun NIS, input rapor, dan foto resmi dilakukan oleh Ustadz/Ustadzah.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('adminPanel')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-800 sm:text-sm"
          >
            <Settings2 className="h-4 w-4" />
            Panel Admin Ustadz
          </button>
        </div>
      </div>
    </div>
  );
}
