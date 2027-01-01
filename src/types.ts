export interface HafalanEntry {
  id: string;
  juz: string;
  surat: string;
  ayat: string;
  nilai: number;
  ket: string;
}

export interface TahsinScores {
  makhraj: number;
  shifat: number;
  tajwid: number;
  fashahah: number;
}

export interface TahsinNotes {
  makhraj?: string;
  shifat?: string;
  tajwid?: string;
  fashahah?: string;
}

export interface KehadiranData {
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
  /** Maintained for backward compatibility with imported v2 JSON */
  sia?: string;
  adab: string;
  ketSikap: string;
}

export interface CatatanItem {
  id: string;
  judul: string;
  detail: string;
  tanggal?: string;
  status?: 'Lunas' | 'Belum Lunas' | 'Info';
}

export interface Santri {
  nis: string;
  pass: string;
  nama: string;
  kelas: string;
  wali: string;
  pembimbing: string;
  semester: string;
  tanggalRapor?: string;
  foto?: string;
  hafalan: HafalanEntry[];
  tahsin: TahsinScores;
  tahsinNotes?: TahsinNotes;
  kehadiran: KehadiranData;
  saran: string;
  absensi: CatatanItem[];
  infaq: CatatanItem[];
  penghubung: CatatanItem[];
}

export interface PpdbEntry {
  id: string;
  nama: string;
  usia: string;
  jenjang: string;
  wali: string;
  telepon: string;
  alamat?: string;
  catatan?: string;
  tanggal: string;
}

export interface RamadhanActivity {
  id: string;
  judul: string;
  keterangan: string;
  waktu?: string;
  /** Exactly 4 photo slots per activity (base64 data URL or null/undefined) */
  fotos: Array<string | null>;
}

export interface RamadhanCalendarDay {
  judul: string;
  waktu?: string;
  keterangan?: string;
}

export interface BeritaKegiatan {
  id: string;
  judul: string;
  deskripsi: string;
  tanggal?: string;
  /** Exactly 4 photo slots per activity (base64 data URL or null) */
  fotos: Array<string | null>;
  /** 1 video slot: YouTube/Vimeo/Drive/MP4 URL or small data:video/* URL */
  video?: string | null;
}

export interface UstadzProfile {
  id: string;
  nama: string;
  pendidikan: string;
  bidang: string;
  foto?: string | null;
}

export interface UstadzAccount {
  id: string;
  nama: string;
  username: string;
  pass: string;
  bidang?: string;
  createdAt: string;
}

export interface AppSettings {
  pimpinanYayasan: string;
  alamatYayasan: string;
  npsn: string;
  waUtama: string;
  adminUser: string;
  adminPass: string;
  superAdminUser: string;
  superAdminPass: string;
}

export interface AppData {
  santri: Record<string, Santri>;
  logoYayasan?: string;
  ppdbList: PpdbEntry[];
  ramadhanActivities: RamadhanActivity[];
  /** Keys are "1" through "30" (day of Ramadhan 1448 H / 2027) */
  ramadhanCalendar: Record<string, RamadhanCalendarDay>;
  /** ISO YYYY-MM-DD estimate for 1 Ramadhan 1448 H (editable by Ustadz) */
  ramadhanStartDate: string;
  /** Informasi & Berita managed exclusively by teachers/admin */
  beritaList: BeritaKegiatan[];
  /** Profil Ustadz / Ustadzah shown inside Profil & Kontak */
  ustadzList: UstadzProfile[];
  /** Accounts created by Super Admin for Ustadz/Admin login */
  ustadzAccounts: UstadzAccount[];
  settings: AppSettings;
}

export type PageId =
  | 'beranda'
  | 'ppdb'
  | 'prestasi'
  | 'program'
  | 'profil'
  | 'loginWali'
  | 'laporanSantri'
  | 'adzan'
  | 'surah'
  | 'adminPanel'
  | 'superAdmin';

export type LaporanTab = 'rapor' | 'absensi' | 'infaq' | 'penghubung';

export type CatatanKategori = 'absensi' | 'infaq' | 'penghubung';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  text: string;
}
