import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  GraduationCap,
  MapPin,
  Phone,
  Settings2,
  Users,
} from 'lucide-react';
import { DEFAULT_AVATAR, KONTAK_PENDAFTARAN, UNIT_LEMBAGA } from '../lib/storage';
import { AppSettings, PageId, UstadzProfile } from '../types';

interface BackBarProps {
  onBack: () => void;
}

function BackBar({ onBack }: BackBarProps) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="btn-back-beranda mb-5 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition active:scale-95"
    >
      <ArrowLeft className="h-4 w-4 shrink-0" />
      Kembali ke Beranda
    </button>
  );
}

export function PrestasiView({ onBack }: BackBarProps) {
  const items = [
    {
      title: "Wisuda & Tasmi' Akbar Juz 30",
      subtitle: 'Kegiatan Tahfidz · Semester Ganjil',
      desc: "Alhamdulillah 35 santri cilik berhasil menuntaskan ujian tasmi' hafalan Juz 30 sekali duduk dengan predikat Mumtaz dan Jayyid Jiddan.",
      icon: Award,
    },
    {
      title: 'Juara MHQ Tingkat Kecamatan Cinere',
      subtitle: 'Prestasi Lomba · Kategori Usia Dini',
      desc: "Perwakilan santri SDIT Kampoeng Tahfidz Cilik meraih Juara 1 Musabaqah Hifdzil Qur'an kategori anak usia dini tingkat Kecamatan Cinere.",
      icon: Award,
    },
    {
      title: 'Pengembangan Ruang Halaqah & Perpustakaan Islami',
      subtitle: 'Sarana Belajar · Kampus Cinere',
      desc: 'Penambahan fasilitas pojok baca kisah Nabi dan ruang belajar ber-AC yang nyaman untuk menunjang konsentrasi hafalan santri.',
      icon: BookOpen,
    },
  ];

  return (
    <div>
      <BackBar onBack={onBack} />
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-emerald-900">Prestasi & Berita Pesantren</h2>
        <p className="mt-1 text-sm text-slate-600">
          Rangkuman capaian santri dan perkembangan fasilitas di Kampoeng Tahfidz Cilik.
        </p>

        <div className="mt-6 divide-y divide-slate-200">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.subtitle}</p>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface ProgramViewProps extends BackBarProps {
  npsn: string;
  onNavigate: (page: PageId) => void;
}

export function ProgramView({ onBack, npsn, onNavigate }: ProgramViewProps) {
  const programs = [
    {
      no: '01',
      title: `SDIT Kampoeng Tahfidz Cilik (NPSN ${npsn})`,
      desc: "Pendidikan dasar terpadu yang memadukan kurikulum nasional dengan program tahfidzul Qur'an harian.",
    },
    {
      no: '02',
      title: 'Kelas Tahsin & Tahfidz Anak',
      desc: 'Bimbingan makhraj, hukum tajwid, dan setoran hafalan harian dengan metode talaqqi yang ramah anak dan bertahap.',
    },
    {
      no: '03',
      title: 'Pembiasaan Adab & Ibadah Harian',
      desc: 'Hafalan doa sehari-hari, hadits pilihan, praktik wudhu, serta pembiasaan shalat Dhuha dan Dzuhur berjamaah.',
    },
  ];

  return (
    <div>
      <BackBar onBack={onBack} />
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-emerald-900">Program Pendidikan & Jadwal Survei</h2>
        <p className="mt-1 text-sm text-slate-600">
          Kurikulum terpadu yang menumbuhkan kecintaan terhadap Al-Qur’an dan akhlak mulia sejak dini.
        </p>

        <div className="mt-6 divide-y divide-slate-200">
          {programs.map((p) => (
            <div key={p.no} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700">{p.no}.</span>
              <div>
                <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-sm text-amber-950">
              <h3 className="font-bold">Jam Survei Lokasi & Konsultasi PPDB</h3>
              <ul className="mt-2 space-y-1 text-amber-900">
                <li className="tabular-nums">Senin – Jumat: 08.00 – 17.00 WIB</li>
                <li className="tabular-nums">Sabtu: 09.00 – 15.00 WIB</li>
                <li>Minggu: Libur (Dengan Janji Temu)</li>
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('ppdb')}
                className="mt-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
              >
                <Calendar className="h-3.5 w-3.5" />
                Isi Formulir PPDB Online
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface ProfilViewProps extends BackBarProps {
  settings: AppSettings;
  ustadzList: UstadzProfile[];
  onOpenAdminUstadz: () => void;
}

export function ProfilView({ onBack, settings, ustadzList, onOpenAdminUstadz }: ProfilViewProps) {
  const [activeTab, setActiveTab] = useState<'kontak' | 'ustadz'>('kontak');

  const mapsQuery = encodeURIComponent(
    `Kampoeng Tahfidz Cilik ${settings.alamatYayasan}`
  );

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
          onClick={onOpenAdminUstadz}
          className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3.5 py-2 text-center text-xs font-semibold text-amber-950 transition hover:bg-amber-100 sm:text-sm"
        >
          <Settings2 className="h-4 w-4 shrink-0" />
          Kelola Profil Ustadz / Ustadzah
        </button>
      </div>

      {/* Segmented Menu inside Profil & Kontak */}
      <div
        role="tablist"
        aria-label="Menu Profil dan Kontak"
        className="mb-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'kontak'}
          onClick={() => setActiveTab('kontak')}
          className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
            activeTab === 'kontak'
              ? 'bg-emerald-800 text-amber-200 shadow-sm'
              : 'text-slate-700 hover:bg-white hover:text-slate-900'
          }`}
        >
          <MapPin className="h-4 w-4 shrink-0" />
          Profil &amp; Kontak Pendaftaran
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ustadz'}
          onClick={() => setActiveTab('ustadz')}
          className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
            activeTab === 'ustadz'
              ? 'bg-emerald-800 text-amber-200 shadow-sm'
              : 'text-slate-700 hover:bg-white hover:text-slate-900'
          }`}
        >
          <Users className="h-4 w-4 shrink-0" />
          Profil Ustadz / Ustadzah ({ustadzList.length})
        </button>
      </div>

      {activeTab === 'kontak' ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-emerald-900">Profil Lembaga &amp; Kontak Cinere</h2>
          <p className="mt-1 text-sm text-slate-600">
            Informasi unit lembaga dan nomor WhatsApp resmi pengurus maupun pendaftaran santri baru.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">Unit Lembaga</p>
                <ul className="mt-1.5 space-y-1.5 text-sm font-semibold text-slate-900">
                  <li>1. {UNIT_LEMBAGA[0]}</li>
                  <li>
                    2. {UNIT_LEMBAGA[1]} (NPSN <span className="font-mono tabular-nums">{settings.npsn}</span>)
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Alamat Lengkap</p>
                <p className="mt-1 flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{settings.alamatYayasan}</span>
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Buka Lokasi di Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500">Kontak Pengurus &amp; Pendaftaran</p>
              <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70">
                {KONTAK_PENDAFTARAN.map((c) => (
                  <div key={c.wa} className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <div>
                      <p className="text-xs font-medium text-slate-600">{c.label}</p>
                      <p className="font-mono text-sm font-semibold tabular-nums text-slate-900">{c.display}</p>
                    </div>
                    <a
                      href={`https://wa.me/${c.wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Chat WA
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-emerald-900">Profil Ustadz / Ustadzah</h2>
          <p className="mt-1 text-sm text-slate-600">
            Mengenal jajaran pengajar di Kampoeng Tahfidz Cilik beserta riwayat pendidikan dan bidang pengajarannya.
          </p>

          {ustadzList.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-amber-400/80 bg-amber-50/40 px-6 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950 text-amber-300">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Profil Ustadz / Ustadzah Belum Diisi
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                Admin dapat menambahkan foto profil, nama lengkap, pendidikan, serta bidang pengajaran di pesantren melalui Panel Admin.
              </p>
              <button
                type="button"
                onClick={onOpenAdminUstadz}
                className="mt-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-amber-200 transition hover:bg-emerald-900"
              >
                <Settings2 className="h-4 w-4" />
                Isi Profil Ustadz / Ustadzah
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ustadzList.map((u) => (
                <article
                  key={u.id}
                  className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <img
                    src={u.foto || DEFAULT_AVATAR}
                    alt={u.nama}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 rounded-xl border border-amber-400/50 bg-white object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="text-base font-bold text-emerald-950">{u.nama}</h3>
                    <div className="flex items-start gap-1.5 text-xs text-slate-700 sm:text-sm">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <div>
                        <span className="font-semibold text-slate-500">Pendidikan: </span>
                        {u.pendidikan}
                      </div>
                    </div>
                    <div className="flex items-start gap-1.5 text-xs text-slate-700 sm:text-sm">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <div>
                        <span className="font-semibold text-slate-500">Bidang Pengajar: </span>
                        {u.bidang}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
