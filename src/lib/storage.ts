import {
  AppData,
  AppSettings,
  BeritaKegiatan,
  CatatanItem,
  HafalanEntry,
  KehadiranData,
  PpdbEntry,
  RamadhanActivity,
  RamadhanCalendarDay,
  Santri,
  TahsinScores,
  UstadzAccount,
  UstadzProfile,
} from '../types';

export const STORAGE_KEY = 'ktc_portal_data_v3';

export const KONTAK_PENDAFTARAN = [
  {
    label: '1. Ustadz Sulhan, S.Pd.I',
    display: '0857-1046-5244',
    wa: '6285710465244',
  },
  {
    label: '2. Ibu Dwy',
    display: '0821-2293-3503',
    wa: '6282122933503',
  },
] as const;

export const UNIT_LEMBAGA = [
  'Pondok Pesantren Kampoeng Tahfidz Cilik',
  'SDIT Kampoeng Tahfidz Cilik',
] as const;

export const PPDB_JENJANG_OPTIONS = [
  'SDIT Reguler',
  'SDIT Boarding School',
  'SLTP Boarding School',
  'Takhassus Tahfidz',
] as const;

export const WA_MAIN_NUMBER = KONTAK_PENDAFTARAN[0].wa;
export const WA_MAIN_DISPLAY = KONTAK_PENDAFTARAN[0].display;

/**
 * Valid SVG Data URLs (fixes broken xmlns='http://w3.org' in the original HTML file).
 */
export const DEFAULT_AVATAR =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#ecfdf5"/>
      <circle cx="60" cy="46" r="22" fill="#047857"/>
      <path d="M22 108c2-24 20-38 38-38s36 14 38 38" fill="#047857"/>
    </svg>`
  );

/**
 * Official logo provided by the user (local attachment in /public/assets/aistudio/).
 */
export const DEFAULT_LOGO = '/assets/aistudio/WhatsApp_Image_2026-12-29_at_22.58.34_2dcc5518.jpeg';

export const LOGO_FALLBACK_SVG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#000000"/>
      <circle cx="60" cy="60" r="50" fill="none" stroke="#d4af37" stroke-width="4"/>
      <path d="M60 28L78 52H42z" fill="#d4af37"/>
      <rect x="44" y="54" width="32" height="28" rx="4" fill="#facc15"/>
    </svg>`
  );

export const DEFAULT_SETTINGS: AppSettings = {
  pimpinanYayasan: 'Kepala Sekolah / Pimpinan Lembaga',
  alamatYayasan:
    'Jl. Cinere Raya Gg. Musholla RT. 04/01 No. 23, Kelurahan Cinere, Kecamatan Cinere, Kota Depok, Jawa Barat 16514',
  npsn: '76712737',
  waUtama: WA_MAIN_NUMBER,
  adminUser: '',
  adminPass: '',
  superAdminUser: 'superadmin',
  superAdminPass: 'ktc2027!',
};

export const KELAS_OPTIONS = [
  'Pra-Tahfidz (PAUD/TK)',
  'SDIT Kelas 1',
  'SDIT Kelas 2',
  'SDIT Kelas 3',
  'SDIT Kelas 4 - 6',
  'Halaqah Tahfidz Sore',
];

export const defaultData: AppData = {
  santri: {},
  ppdbList: [],
  ramadhanActivities: [],
  ramadhanCalendar: {},
  ramadhanStartDate: '2027-02-08',
  beritaList: [],
  ustadzList: [],
  ustadzAccounts: [],
  settings: { ...DEFAULT_SETTINGS },
};

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function clampScore(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function hitungPredikat(nilai: number): string {
  const n = Number(nilai);
  if (!Number.isFinite(n)) return '-';
  if (n >= 90) return 'Mumtaz';
  if (n >= 80) return 'Jayyid Jiddan';
  if (n >= 70) return 'Jayyid';
  return 'Maqbul';
}

export function getPredikatKeterangan(nilai: number): string {
  const n = Number(nilai);
  if (n >= 90) return 'Istimewa';
  if (n >= 80) return 'Sangat Baik';
  if (n >= 70) return 'Baik';
  return 'Cukup';
}

/**
 * Generates score-aware evaluation notes for Tahsin aspects when teacher hasn't customized them.
 */
export function getCatatanTahsin(aspek: keyof TahsinScores, nilai: number, custom?: string): string {
  if (custom && custom.trim()) return custom.trim();
  const n = Number(nilai);
  if (aspek === 'makhraj') {
    if (n >= 90) return 'Pengucapan huruf hijaiyah sangat jelas dan tepat.';
    if (n >= 80) return 'Pengucapan huruf hijaiyah jelas, pertahankan.';
    if (n >= 70) return 'Cukup tepat, perlu latihan huruf-huruf mirip.';
    return 'Perlu bimbingan intensif pelafalan makhraj.';
  }
  if (aspek === 'shifat') {
    if (n >= 90) return 'Sifat huruf tebal, tipis, dan hams sangat konsisten.';
    if (n >= 80) return 'Konsisten pada sebagian besar huruf tebal/tipis.';
    if (n >= 70) return 'Perlu latihan konsistensi qalqalah & tafkhim.';
    return 'Perlu pembiasaan ulang sifat-sifat dasar huruf.';
  }
  if (aspek === 'tajwid') {
    if (n >= 90) return 'Penguasaan ghunnah, idgham, dan mad sangat baik.';
    if (n >= 80) return 'Pemahaman ghunnah & panjang-pendek baik.';
    if (n >= 70) return 'Perlu lebih teliti pada hukum mad & nun mati.';
    return 'Perlu pendampingan ulang hukum dasar tajwid.';
  }
  if (n >= 90) return 'Tempo tartil sangat stabil, tenang, dan fasih.';
  if (n >= 80) return 'Tempo bacaan stabil dan tidak tergesa-gesa.';
  if (n >= 70) return 'Cukup lancar, terus latih kelancaran sambung ayat.';
  return 'Perlu latihan membaca perlahan dengan talaqqi.';
}

export function formatTanggalIndonesia(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function parseSiaParts(sia?: string): { sakit: number; izin: number; alpha: number } {
  if (!sia) return { sakit: 0, izin: 0, alpha: 0 };
  const parts = sia.split('/').map((p) => Number.parseInt(p.trim(), 10));
  return {
    sakit: Number.isFinite(parts[0]) && parts[0] >= 0 ? parts[0] : 0,
    izin: Number.isFinite(parts[1]) && parts[1] >= 0 ? parts[1] : 0,
    alpha: Number.isFinite(parts[2]) && parts[2] >= 0 ? parts[2] : 0,
  };
}

export function buildSiaString(sakit: number, izin: number, alpha: number): string {
  return `${Math.max(0, Math.round(sakit || 0))} / ${Math.max(0, Math.round(izin || 0))} / ${Math.max(0, Math.round(alpha || 0))}`;
}

function normalizeCatatanList(list: unknown, prefix: string): CatatanItem[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `${prefix}-${idx}-${Date.now()}`,
      judul: typeof item.judul === 'string' ? item.judul : '',
      detail: typeof item.detail === 'string' ? item.detail : '',
      tanggal: typeof item.tanggal === 'string' ? item.tanggal : undefined,
      status:
        item.status === 'Lunas' || item.status === 'Belum Lunas' || item.status === 'Info'
          ? item.status
          : undefined,
    }));
}

function normalizeHafalanList(list: unknown): HafalanEntry[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `h-${idx}-${Date.now()}`,
      juz: typeof item.juz === 'string' ? item.juz : 'Juz 30',
      surat: typeof item.surat === 'string' ? item.surat : '',
      ayat: typeof item.ayat === 'string' ? item.ayat : '',
      nilai: clampScore(Number(item.nilai ?? 0)),
      ket: typeof item.ket === 'string' ? item.ket : '',
    }));
}

function normalizeSantri(nisKey: string, raw: Record<string, unknown>): Santri {
  const rawTahsin = (raw.tahsin && typeof raw.tahsin === 'object' ? raw.tahsin : {}) as Record<string, unknown>;
  const rawKehadiran = (raw.kehadiran && typeof raw.kehadiran === 'object'
    ? raw.kehadiran
    : {}) as Record<string, unknown>;
  const parsedSia = parseSiaParts(typeof rawKehadiran.sia === 'string' ? rawKehadiran.sia : undefined);
  const sakit = Number.isFinite(Number(rawKehadiran.sakit))
    ? Math.max(0, Math.round(Number(rawKehadiran.sakit)))
    : parsedSia.sakit;
  const izin = Number.isFinite(Number(rawKehadiran.izin))
    ? Math.max(0, Math.round(Number(rawKehadiran.izin)))
    : parsedSia.izin;
  const alpha = Number.isFinite(Number(rawKehadiran.alpha))
    ? Math.max(0, Math.round(Number(rawKehadiran.alpha)))
    : parsedSia.alpha;

  const kehadiran: KehadiranData = {
    hadir: Number.isFinite(Number(rawKehadiran.hadir))
      ? Math.max(0, Math.round(Number(rawKehadiran.hadir)))
      : 45,
    sakit,
    izin,
    alpha,
    sia: buildSiaString(sakit, izin, alpha),
    adab: typeof rawKehadiran.adab === 'string' && rawKehadiran.adab ? rawKehadiran.adab : 'Sangat Baik (A)',
    ketSikap:
      typeof rawKehadiran.ketSikap === 'string' && rawKehadiran.ketSikap
        ? rawKehadiran.ketSikap
        : 'Mengikuti kegiatan halaqah dengan baik.',
  };

  const rawNotes = raw.tahsinNotes && typeof raw.tahsinNotes === 'object'
    ? (raw.tahsinNotes as Record<string, unknown>)
    : undefined;

  return {
    nis: typeof raw.nis === 'string' && raw.nis.trim() ? raw.nis.trim() : nisKey,
    pass: typeof raw.pass === 'string' ? raw.pass : '123456',
    nama: typeof raw.nama === 'string' ? raw.nama : 'Santri',
    kelas: typeof raw.kelas === 'string' ? raw.kelas : 'SDIT Kelas 1',
    wali: typeof raw.wali === 'string' ? raw.wali : '-',
    pembimbing:
      typeof raw.pembimbing === 'string' && raw.pembimbing.trim()
        ? raw.pembimbing
        : 'Ust. Sulhan, S.Pd.I',
    semester:
      typeof raw.semester === 'string' && raw.semester.trim()
        ? raw.semester
        : 'Ganjil / 2026–2027',
    tanggalRapor: typeof raw.tanggalRapor === 'string' ? raw.tanggalRapor : formatTanggalIndonesia(),
    foto: typeof raw.foto === 'string' ? raw.foto : undefined,
    hafalan: normalizeHafalanList(raw.hafalan),
    tahsin: {
      makhraj: clampScore(Number(rawTahsin.makhraj ?? 85)),
      shifat: clampScore(Number(rawTahsin.shifat ?? 85)),
      tajwid: clampScore(Number(rawTahsin.tajwid ?? 85)),
      fashahah: clampScore(Number(rawTahsin.fashahah ?? 85)),
    },
    tahsinNotes: rawNotes
      ? {
          makhraj: typeof rawNotes.makhraj === 'string' ? rawNotes.makhraj : undefined,
          shifat: typeof rawNotes.shifat === 'string' ? rawNotes.shifat : undefined,
          tajwid: typeof rawNotes.tajwid === 'string' ? rawNotes.tajwid : undefined,
          fashahah: typeof rawNotes.fashahah === 'string' ? rawNotes.fashahah : undefined,
        }
      : undefined,
    kehadiran,
    saran:
      typeof raw.saran === 'string'
        ? raw.saran
        : "Terus semangat menghafal dan mengulang bacaan Al-Qur'an bersama orang tua di rumah.",
    absensi: normalizeCatatanList(raw.absensi, 'a'),
    infaq: normalizeCatatanList(raw.infaq, 'i'),
    penghubung: normalizeCatatanList(raw.penghubung, 'p'),
  };
}

export function normalizeAppData(parsed: unknown): AppData {
  if (!parsed || typeof parsed !== 'object') return defaultData;
  const obj = parsed as Record<string, unknown>;
  const rawSantri = obj.santri && typeof obj.santri === 'object' ? (obj.santri as Record<string, unknown>) : {};

  const santri: Record<string, Santri> = {};
  Object.entries(rawSantri).forEach(([key, value]) => {
    if (value && typeof value === 'object') {
      santri[key] = normalizeSantri(key, value as Record<string, unknown>);
    }
  });

  const ppdbList: PpdbEntry[] = Array.isArray(obj.ppdbList)
    ? obj.ppdbList
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: typeof item.id === 'string' ? item.id : `ppdb-${idx}`,
          nama: typeof item.nama === 'string' ? item.nama : '',
          usia: typeof item.usia === 'string' ? item.usia : '',
          jenjang: typeof item.jenjang === 'string' ? item.jenjang : '',
          wali: typeof item.wali === 'string' ? item.wali : '',
          telepon: typeof item.telepon === 'string' ? item.telepon : '',
          alamat: typeof item.alamat === 'string' ? item.alamat : undefined,
          catatan: typeof item.catatan === 'string' ? item.catatan : undefined,
          tanggal: typeof item.tanggal === 'string' ? item.tanggal : '',
        }))
    : [];

  const rawSettings = obj.settings && typeof obj.settings === 'object' ? (obj.settings as Record<string, unknown>) : {};
  const settings: AppSettings = {
    pimpinanYayasan:
      typeof rawSettings.pimpinanYayasan === 'string' &&
      rawSettings.pimpinanYayasan.trim() &&
      !/yayasan|qoiman|qurroul/i.test(rawSettings.pimpinanYayasan)
        ? rawSettings.pimpinanYayasan
        : DEFAULT_SETTINGS.pimpinanYayasan,
    alamatYayasan:
      typeof rawSettings.alamatYayasan === 'string' && rawSettings.alamatYayasan.trim()
        ? rawSettings.alamatYayasan
        : DEFAULT_SETTINGS.alamatYayasan,
    npsn:
      typeof rawSettings.npsn === 'string' && rawSettings.npsn.trim()
        ? rawSettings.npsn
        : DEFAULT_SETTINGS.npsn,
    waUtama:
      typeof rawSettings.waUtama === 'string' && rawSettings.waUtama.trim()
        ? rawSettings.waUtama.replace(/\D/g, '')
        : DEFAULT_SETTINGS.waUtama,
    adminUser: typeof rawSettings.adminUser === 'string' ? rawSettings.adminUser.trim() : '',
    adminPass: typeof rawSettings.adminPass === 'string' ? rawSettings.adminPass : '',
    superAdminUser:
      typeof rawSettings.superAdminUser === 'string' && rawSettings.superAdminUser.trim()
        ? rawSettings.superAdminUser.trim()
        : DEFAULT_SETTINGS.superAdminUser,
    superAdminPass:
      typeof rawSettings.superAdminPass === 'string' && rawSettings.superAdminPass.trim()
        ? rawSettings.superAdminPass
        : DEFAULT_SETTINGS.superAdminPass,
  };

  const ramadhanActivities: RamadhanActivity[] = Array.isArray(obj.ramadhanActivities)
    ? obj.ramadhanActivities
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => {
          const rawFotos = Array.isArray(item.fotos) ? item.fotos : [];
          const fotos: Array<string | null> = [0, 1, 2, 3].map((slot) =>
            typeof rawFotos[slot] === 'string' && rawFotos[slot] ? (rawFotos[slot] as string) : null
          );
          return {
            id: typeof item.id === 'string' && item.id ? item.id : `ram-${idx}-${Date.now()}`,
            judul: typeof item.judul === 'string' ? item.judul : '',
            keterangan: typeof item.keterangan === 'string' ? item.keterangan : '',
            waktu: typeof item.waktu === 'string' ? item.waktu : undefined,
            fotos,
          };
        })
    : [];

  const ramadhanCalendar: Record<string, RamadhanCalendarDay> = {};
  if (obj.ramadhanCalendar && typeof obj.ramadhanCalendar === 'object') {
    Object.entries(obj.ramadhanCalendar as Record<string, unknown>).forEach(([dayKey, value]) => {
      const dayNum = Number(dayKey);
      if (dayNum >= 1 && dayNum <= 30 && value && typeof value === 'object') {
        const v = value as Record<string, unknown>;
        const judul = typeof v.judul === 'string' ? v.judul.trim() : '';
        const waktu = typeof v.waktu === 'string' ? v.waktu.trim() : '';
        const keterangan = typeof v.keterangan === 'string' ? v.keterangan.trim() : '';
        if (judul || waktu || keterangan) {
          ramadhanCalendar[String(dayNum)] = {
            judul,
            waktu: waktu || undefined,
            keterangan: keterangan || undefined,
          };
        }
      }
    });
  }

  const ramadhanStartDate =
    typeof obj.ramadhanStartDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.ramadhanStartDate)
      ? obj.ramadhanStartDate
      : '2027-02-08';

  const beritaList: BeritaKegiatan[] = Array.isArray(obj.beritaList)
    ? obj.beritaList
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => {
          const rawFotos = Array.isArray(item.fotos) ? item.fotos : [];
          const fotos: Array<string | null> = [0, 1, 2, 3].map((slot) =>
            typeof rawFotos[slot] === 'string' && rawFotos[slot] ? (rawFotos[slot] as string) : null
          );
          const videoRaw = typeof item.video === 'string' ? item.video.trim() : '';
          return {
            id: typeof item.id === 'string' && item.id ? item.id : `brt-${idx}-${Date.now()}`,
            judul: typeof item.judul === 'string' ? item.judul : '',
            deskripsi: typeof item.deskripsi === 'string' ? item.deskripsi : '',
            tanggal: typeof item.tanggal === 'string' && item.tanggal.trim() ? item.tanggal.trim() : undefined,
            fotos,
            video: videoRaw || null,
          };
        })
    : [];

  const ustadzList: UstadzProfile[] = Array.isArray(obj.ustadzList)
    ? obj.ustadzList
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: typeof item.id === 'string' && item.id ? item.id : `ust-${idx}-${Date.now()}`,
          nama: typeof item.nama === 'string' ? item.nama : '',
          pendidikan: typeof item.pendidikan === 'string' ? item.pendidikan : '',
          bidang: typeof item.bidang === 'string' ? item.bidang : '',
          foto: typeof item.foto === 'string' && item.foto ? item.foto : null,
        }))
    : [];

  const ustadzAccounts: UstadzAccount[] = Array.isArray(obj.ustadzAccounts)
    ? obj.ustadzAccounts
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: typeof item.id === 'string' && item.id ? item.id : `acc-${idx}-${Date.now()}`,
          nama: typeof item.nama === 'string' ? item.nama : '',
          username: typeof item.username === 'string' ? item.username.trim() : '',
          pass: typeof item.pass === 'string' ? item.pass : '',
          bidang: typeof item.bidang === 'string' && item.bidang.trim() ? item.bidang.trim() : undefined,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : formatTanggalIndonesia(),
        }))
        .filter((a) => Boolean(a.username && a.pass))
    : [];

  return {
    santri,
    logoYayasan: typeof obj.logoYayasan === 'string' ? obj.logoYayasan : undefined,
    ppdbList,
    ramadhanActivities,
    ramadhanCalendar,
    ramadhanStartDate,
    beritaList,
    ustadzList,
    ustadzAccounts,
    settings,
  };
}

export type ParsedVideo =
  | { kind: 'embed'; src: string }
  | { kind: 'file'; src: string }
  | { kind: 'link'; src: string };

/**
 * Safely parses a video URL or small data:video/* URL into an embeddable player descriptor.
 */
export function parseVideoSource(raw?: string | null): ParsedVideo | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('data:video/')) {
    return { kind: 'file', src: trimmed };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const host = url.hostname.replace(/^www\./, '').toLowerCase();

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const v = url.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) {
      return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${v}` };
    }
    const shortsMatch = url.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,20})/);
    if (shortsMatch) {
      return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}` };
    }
    const embedMatch = url.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,20})/);
    if (embedMatch) {
      return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${embedMatch[1]}` };
    }
  }

  if (host === 'youtu.be') {
    const id = url.pathname.replace(/^\//, '').split('/')[0];
    if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
      return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
  }

  if (host === 'vimeo.com') {
    const id = url.pathname.replace(/^\//, '').split('/')[0];
    if (id && /^\d+$/.test(id)) {
      return { kind: 'embed', src: `https://player.vimeo.com/video/${id}` };
    }
  }

  if (host === 'drive.google.com') {
    const driveMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
      return { kind: 'embed', src: `https://drive.google.com/file/d/${driveMatch[1]}/preview` };
    }
  }

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url.pathname)) {
    return { kind: 'file', src: trimmed };
  }

  return { kind: 'link', src: trimmed };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw);
    return normalizeAppData(parsed);
  } catch {
    return defaultData;
  }
}

export function saveAppData(data: AppData): { ok: true } | { ok: false; error: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)) {
      return {
        ok: false,
        error:
          'Penyimpanan browser penuh. Gunakan foto dengan ukuran lebih kecil atau hapus foto yang tidak diperlukan.',
      };
    }
    return { ok: false, error: 'Gagal menyimpan data ke penyimpanan browser.' };
  }
}

export function kompresGambar(file: File, maxLebar: number): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih harus berupa gambar (JPG/PNG/WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result !== 'string') {
        reject(new Error('Format gambar tidak didukung.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak valid atau rusak.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxLebar) {
          h = Math.round((h * maxLebar) / w);
          w = maxLebar;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses gambar di browser.'));
          return;
        }
        // Preserve transparency for PNG/WebP logos
        const isTransparent = file.type === 'image/png' || file.type === 'image/webp';
        if (!isTransparent) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const outType = isTransparent ? 'image/webp' : 'image/jpeg';
        resolve(canvas.toDataURL(outType, 0.8));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function buildPpdbMessage(entry: Omit<PpdbEntry, 'id' | 'tanggal'>): string {
  const lines = [
    "Assalamu'alaikum Admin Kampoeng Tahfidz Cilik, saya ingin mendaftarkan santri baru:",
    `- Nama Calon Santri: ${entry.nama}`,
    `- Usia: ${entry.usia ? `${entry.usia} Tahun` : '-'}`,
    `- Jenjang/Program: ${entry.jenjang}`,
    `- Nama Orang Tua/Wali: ${entry.wali}`,
    `- No. WhatsApp Wali: ${entry.telepon || '-'}`,
  ];
  if (entry.alamat?.trim()) lines.push(`- Alamat Domisili: ${entry.alamat.trim()}`);
  if (entry.catatan?.trim()) lines.push(`- Catatan: ${entry.catatan.trim()}`);
  return lines.join('\n');
}

/**
 * Fixes broken WhatsApp link from original HTML (`https://wa.me{teks}`)
 * by including country-coded phone number, `?text=`, and `encodeURIComponent`.
 */
export function buildWhatsAppPpdbUrl(waNumber: string, message: string): string {
  const cleanPhone = waNumber.replace(/\D/g, '') || WA_MAIN_NUMBER;
  const intlPhone = cleanPhone.startsWith('0') ? `62${cleanPhone.slice(1)}` : cleanPhone;
  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}

export interface BackupSummary {
  santri: number;
  ppdb: number;
  ramadhan: number;
  ramadhanDays: number;
  berita: number;
  ustadzProfiles: number;
  ustadzAccounts: number;
  hasLogo: boolean;
}

export interface ParsedBackup {
  data: AppData;
  isPublicOnly: boolean;
  summary: BackupSummary;
  exportedAt?: string;
}

export function getBackupSummary(data: AppData): BackupSummary {
  return {
    santri: Object.keys(data.santri || {}).length,
    ppdb: (data.ppdbList || []).length,
    ramadhan: (data.ramadhanActivities || []).length,
    ramadhanDays: Object.keys(data.ramadhanCalendar || {}).length,
    berita: (data.beritaList || []).length,
    ustadzProfiles: (data.ustadzList || []).length,
    ustadzAccounts: (data.ustadzAccounts || []).length,
    hasLogo: Boolean(data.logoYayasan),
  };
}

export function exportDataJson(data: AppData, mode: 'full' | 'public' = 'full'): void {
  const exportedAt = new Date().toISOString();
  const stamp = exportedAt.slice(0, 10);

  const payload =
    mode === 'public'
      ? {
          backupType: 'public',
          exportedAt,
          santri: data.santri,
          logoYayasan: data.logoYayasan,
          ppdbList: [],
          ramadhanActivities: data.ramadhanActivities,
          ramadhanCalendar: data.ramadhanCalendar,
          ramadhanStartDate: data.ramadhanStartDate,
          beritaList: data.beritaList,
          ustadzList: data.ustadzList,
          ustadzAccounts: [],
          settings: {
            pimpinanYayasan: data.settings.pimpinanYayasan,
            alamatYayasan: data.settings.alamatYayasan,
            npsn: data.settings.npsn,
            waUtama: data.settings.waUtama,
          },
        }
      : {
          backupType: 'full',
          exportedAt,
          ...data,
        };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    mode === 'public'
      ? `sinkron-wali-ktc-${stamp}.json`
      : `backup-penuh-ktc-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupJsonText(rawText: string): ParsedBackup {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Isi file JSON tidak valid.');
  }
  const obj = parsed as Record<string, unknown>;
  const hasKnownKey =
    'santri' in obj ||
    'ramadhanActivities' in obj ||
    'beritaList' in obj ||
    'ustadzList' in obj ||
    'ustadzAccounts' in obj ||
    'ppdbList' in obj ||
    'settings' in obj;
  if (!hasKnownKey) {
    throw new Error('Struktur file backup JSON Kampoeng Tahfidz Cilik tidak dikenali.');
  }

  const rawSettings =
    obj.settings && typeof obj.settings === 'object' ? (obj.settings as Record<string, unknown>) : {};
  const hasAuthInFile =
    obj.backupType !== 'public' &&
    ((typeof rawSettings.superAdminUser === 'string' && rawSettings.superAdminUser.trim().length > 0) ||
      (typeof rawSettings.superAdminPass === 'string' && rawSettings.superAdminPass.length > 0) ||
      (Array.isArray(obj.ustadzAccounts) && obj.ustadzAccounts.length > 0));

  const isPublicOnly = obj.backupType === 'public' || !hasAuthInFile;
  const normalized = normalizeAppData(obj);

  return {
    data: normalized,
    isPublicOnly,
    summary: getBackupSummary(normalized),
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : undefined,
  };
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of current) map.set(item.id, item);
  for (const item of incoming) map.set(item.id, item);
  return Array.from(map.values());
}

export function applyImportedBackup(
  current: AppData,
  backup: ParsedBackup,
  mode: 'replace' | 'merge',
  allowAuthOverwrite: boolean
): AppData {
  const incoming = backup.data;
  const shouldKeepAuth = !allowAuthOverwrite || backup.isPublicOnly;

  const nextSettings: AppSettings = shouldKeepAuth
    ? {
        ...incoming.settings,
        adminUser: current.settings.adminUser,
        adminPass: current.settings.adminPass,
        superAdminUser: current.settings.superAdminUser,
        superAdminPass: current.settings.superAdminPass,
      }
    : incoming.settings;

  const nextUstadzAccounts = shouldKeepAuth
    ? current.ustadzAccounts
    : mode === 'merge'
      ? mergeById(current.ustadzAccounts, incoming.ustadzAccounts)
      : incoming.ustadzAccounts;

  if (mode === 'replace') {
    return {
      ...incoming,
      logoYayasan: incoming.logoYayasan || current.logoYayasan,
      ppdbList: backup.isPublicOnly ? current.ppdbList : incoming.ppdbList,
      ustadzAccounts: nextUstadzAccounts,
      settings: nextSettings,
    };
  }

  return {
    santri: { ...current.santri, ...incoming.santri },
    logoYayasan: incoming.logoYayasan || current.logoYayasan,
    ppdbList: backup.isPublicOnly
      ? current.ppdbList
      : mergeById(current.ppdbList, incoming.ppdbList),
    ramadhanActivities: mergeById(current.ramadhanActivities, incoming.ramadhanActivities),
    ramadhanCalendar: { ...current.ramadhanCalendar, ...incoming.ramadhanCalendar },
    ramadhanStartDate: incoming.ramadhanStartDate || current.ramadhanStartDate,
    beritaList: mergeById(current.beritaList, incoming.beritaList),
    ustadzList: mergeById(current.ustadzList, incoming.ustadzList),
    ustadzAccounts: nextUstadzAccounts,
    settings: nextSettings,
  };
}

