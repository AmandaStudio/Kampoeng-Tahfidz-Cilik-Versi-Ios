import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  LogOut,
  MessageSquarePlus,
  Newspaper,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  DEFAULT_AVATAR,
  DEFAULT_LOGO,
  KELAS_OPTIONS,
  LOGO_FALLBACK_SVG,
  ParsedBackup,
  applyImportedBackup,
  buildSiaString,
  clampScore,
  createId,
  exportDataJson,
  formatTanggalIndonesia,
  hitungPredikat,
  kompresGambar,
  parseBackupJsonText,
} from '../lib/storage';
import {
  AppData,
  AppSettings,
  CatatanItem,
  CatatanKategori,
  HafalanEntry,
  Santri,
  ToastKind,
} from '../types';
import { AdminBeritaSection } from './AdminBeritaSection';
import { AdminRamadhanSection } from './AdminRamadhanSection';
import { AdminUstadzSection } from './AdminUstadzSection';
import { ConfirmDialog } from './ConfirmDialog';
import { JsonBackupModal } from './JsonBackupModal';

export type AdminSubTab = 'akun' | 'rapor' | 'harian' | 'foto' | 'ramadhan' | 'berita' | 'ustadz' | 'data';

interface AdminPanelViewProps {
  data: AppData;
  isAdminLoggedIn: boolean;
  currentAdminName?: string;
  initialSubTab?: AdminSubTab;
  onAdminLogin: (adminName: string) => void;
  onAdminLogout: () => void;
  onUpdateData: (updater: (prev: AppData) => AppData, successMessage?: string) => boolean;
  onResetAllData: () => void;
  onBack: () => void;
  onToast: (kind: ToastKind, text: string) => void;
}

export function AdminPanelView({
  data,
  isAdminLoggedIn,
  currentAdminName,
  initialSubTab,
  onAdminLogin,
  onAdminLogout,
  onUpdateData,
  onResetAllData,
  onBack,
  onToast,
}: AdminPanelViewProps) {
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);

  const [subTab, setSubTab] = useState<AdminSubTab>(initialSubTab || 'akun');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const santriKeys = Object.keys(data.santri);
  const [selectedNis, setSelectedNis] = useState<string>(santriKeys[0] || '');

  // Keep selectedNis valid when students are added/deleted
  useEffect(() => {
    if (!data.santri[selectedNis]) {
      setSelectedNis(Object.keys(data.santri)[0] || '');
    }
  }, [data.santri, selectedNis]);

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Ya',
    onConfirm: () => {},
  });
  const [pendingBackup, setPendingBackup] = useState<ParsedBackup | null>(null);

  // Sub-tab 1: Add/Edit Akun NIS
  const [editingNis, setEditingNis] = useState<string | null>(null);
  const [formNis, setFormNis] = useState('');
  const [formPass, setFormPass] = useState('');
  const [formNama, setFormNama] = useState('');
  const [formKelas, setFormKelas] = useState(KELAS_OPTIONS[1]);
  const [formWali, setFormWali] = useState('');
  const [formPembimbing, setFormPembimbing] = useState('Ust. Sulhan, S.Pd.I');

  // Sub-tab 2: Rapor form state
  const [inpJuz, setInpJuz] = useState('Juz 30');
  const [inpSurat, setInpSurat] = useState('');
  const [inpAyat, setInpAyat] = useState('');
  const [inpNilaiSurat, setInpNilaiSurat] = useState('');
  const [inpKetSurat, setInpKetSurat] = useState('');
  const [editingHafalanId, setEditingHafalanId] = useState<string | null>(null);

  const [makhraj, setMakhraj] = useState('88');
  const [shifat, setShifat] = useState('86');
  const [tajwid, setTajwid] = useState('87');
  const [fashahah, setFashahah] = useState('89');
  const [noteMakhraj, setNoteMakhraj] = useState('');
  const [noteShifat, setNoteShifat] = useState('');
  const [noteTajwid, setNoteTajwid] = useState('');
  const [noteFashahah, setNoteFashahah] = useState('');

  const [hadir, setHadir] = useState('45');
  const [sakit, setSakit] = useState('0');
  const [izin, setIzin] = useState('0');
  const [alpha, setAlpha] = useState('0');
  const [adab, setAdab] = useState('Sangat Baik (A)');
  const [ketSikap, setKetSikap] = useState('');
  const [semester, setSemester] = useState('Ganjil / 2026–2027');
  const [tanggalRapor, setTanggalRapor] = useState(formatTanggalIndonesia());
  const [saran, setSaran] = useState('');
  const [templateSaran, setTemplateSaran] = useState('');

  // Sub-tab 3: Catatan Harian
  const [katHarian, setKatHarian] = useState<CatatanKategori>('absensi');
  const [judulHarian, setJudulHarian] = useState('');
  const [detailHarian, setDetailHarian] = useState('');
  const [statusInfaq, setStatusInfaq] = useState<'Lunas' | 'Belum Lunas'>('Lunas');

  // Sub-tab 5: Settings
  const [settingsForm, setSettingsForm] = useState<AppSettings>(data.settings);

  useEffect(() => {
    setSettingsForm(data.settings);
  }, [data.settings]);

  const currentSantri: Santri | undefined = data.santri[selectedNis];

  // Sync Rapor form when selected student changes
  useEffect(() => {
    if (!currentSantri) return;
    setMakhraj(String(currentSantri.tahsin.makhraj));
    setShifat(String(currentSantri.tahsin.shifat));
    setTajwid(String(currentSantri.tahsin.tajwid));
    setFashahah(String(currentSantri.tahsin.fashahah));
    setNoteMakhraj(currentSantri.tahsinNotes?.makhraj || '');
    setNoteShifat(currentSantri.tahsinNotes?.shifat || '');
    setNoteTajwid(currentSantri.tahsinNotes?.tajwid || '');
    setNoteFashahah(currentSantri.tahsinNotes?.fashahah || '');
    setHadir(String(currentSantri.kehadiran.hadir));
    setSakit(String(currentSantri.kehadiran.sakit));
    setIzin(String(currentSantri.kehadiran.izin));
    setAlpha(String(currentSantri.kehadiran.alpha));
    setAdab(currentSantri.kehadiran.adab);
    setKetSikap(currentSantri.kehadiran.ketSikap);
    setSemester(currentSantri.semester);
    setTanggalRapor(currentSantri.tanggalRapor || formatTanggalIndonesia());
    setSaran(currentSantri.saran);
    setTemplateSaran('');
    setEditingHafalanId(null);
  }, [selectedNis, currentSantri?.nis]);

  function handleAdminLoginSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanUser = adminUser.trim().toLowerCase();
    if (!cleanUser || !adminPass) {
      onToast('error', 'ID Ustadz dan kata sandi wajib diisi.');
      return;
    }
    const accounts = data.ustadzAccounts || [];
    if (accounts.length === 0) {
      onToast('error', 'Belum ada akun Ustadz yang terdaftar. Silakan hubungi pengelola.');
      return;
    }
    const matched = accounts.find(
      (acc) => acc.username.trim().toLowerCase() === cleanUser && acc.pass === adminPass
    );
    if (matched) {
      onAdminLogin(matched.nama);
      setAdminUser('');
      setAdminPass('');
      onToast('success', `Selamat datang, ${matched.nama}.`);
    } else {
      onToast('error', 'ID Ustadz atau kata sandi salah.');
    }
  }

  function resetAccountForm() {
    setEditingNis(null);
    setFormNis('');
    setFormPass('');
    setFormNama('');
    setFormKelas(KELAS_OPTIONS[1]);
    setFormWali('');
    setFormPembimbing('Ust. Sulhan, S.Pd.I');
  }

  function handleSaveAkun(e: FormEvent) {
    e.preventDefault();
    const cleanNis = formNis.trim();
    const cleanPass = formPass.trim();
    const cleanNama = formNama.trim();
    const cleanWali = formWali.trim() || '-';
    const cleanPembimbing = formPembimbing.trim() || 'Ust. Sulhan, S.Pd.I';

    if (!cleanNis || !cleanPass || !cleanNama) {
      onToast('error', 'NIS, kata sandi, dan nama lengkap santri wajib diisi.');
      return;
    }
    if (cleanPass.length < 4) {
      onToast('error', 'Kata sandi wali santri minimal 4 karakter.');
      return;
    }

    if (editingNis) {
      const ok = onUpdateData((prev) => {
        const existing = prev.santri[editingNis];
        if (!existing) return prev;
        return {
          ...prev,
          santri: {
            ...prev.santri,
            [editingNis]: {
              ...existing,
              pass: cleanPass,
              nama: cleanNama,
              kelas: formKelas,
              wali: cleanWali,
              pembimbing: cleanPembimbing,
            },
          },
        };
      }, `Data santri ${cleanNama} berhasil diperbarui.`);
      if (ok) resetAccountForm();
      return;
    }

    if (data.santri[cleanNis]) {
      onToast(
        'error',
        `NIS ${cleanNis} sudah terdaftar atas nama ${data.santri[cleanNis].nama}. Gunakan tombol Edit untuk mengubah data.`
      );
      return;
    }

    const newSantri: Santri = {
      nis: cleanNis,
      pass: cleanPass,
      nama: cleanNama,
      kelas: formKelas,
      wali: cleanWali,
      pembimbing: cleanPembimbing,
      semester: 'Ganjil / 2026–2027',
      tanggalRapor: formatTanggalIndonesia(),
      hafalan: [],
      tahsin: { makhraj: 88, shifat: 86, tajwid: 87, fashahah: 89 },
      kehadiran: {
        hadir: 45,
        sakit: 0,
        izin: 0,
        alpha: 0,
        sia: '0 / 0 / 0',
        adab: 'Sangat Baik (A)',
        ketSikap: 'Mengikuti kegiatan halaqah dengan baik.',
      },
      saran: `Alhamdulillah, terus semangat menghafal dan muraja'ah Al-Qur'an bersama ayah dan bunda di rumah, ananda ${cleanNama}.`,
      absensi: [],
      infaq: [],
      penghubung: [],
    };

    const ok = onUpdateData(
      (prev) => ({
        ...prev,
        santri: { ...prev.santri, [cleanNis]: newSantri },
      }),
      `Akun NIS ${cleanNis} (${cleanNama}) berhasil dibuat.`
    );
    if (ok) {
      setSelectedNis(cleanNis);
      resetAccountForm();
    }
  }

  function startEditAkun(s: Santri) {
    setEditingNis(s.nis);
    setFormNis(s.nis);
    setFormPass(s.pass);
    setFormNama(s.nama);
    setFormKelas(s.kelas);
    setFormWali(s.wali === '-' ? '' : s.wali);
    setFormPembimbing(s.pembimbing);
  }

  function confirmDeleteAkun(s: Santri) {
    setConfirmState({
      open: true,
      title: `Hapus akun NIS ${s.nis}?`,
      description: `Seluruh data rapor, hafalan, absensi, infaq, dan buku penghubung milik ${s.nama} akan dihapus dari penyimpanan lokal.`,
      confirmLabel: 'Hapus Akun',
      destructive: true,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        onUpdateData((prev) => {
          const next = { ...prev.santri };
          delete next[s.nis];
          return { ...prev, santri: next };
        }, `Akun NIS ${s.nis} berhasil dihapus.`);
      },
    });
  }

  function handleSaveHafalan(e: FormEvent) {
    e.preventDefault();
    if (!currentSantri) return;
    const cleanSurat = inpSurat.trim();
    if (!cleanSurat) {
      onToast('error', 'Nama surat wajib diisi.');
      return;
    }
    if (inpNilaiSurat.trim() === '') {
      onToast('error', 'Nilai angka (0 – 100) wajib diisi.');
      return;
    }
    const numericNilai = Number(inpNilaiSurat);
    if (!Number.isFinite(numericNilai) || numericNilai < 0 || numericNilai > 100) {
      onToast('error', 'Nilai harus berupa angka antara 0 sampai 100.');
      return;
    }

    const entry: HafalanEntry = {
      id: editingHafalanId || createId('h'),
      juz: inpJuz.trim() || 'Juz 30',
      surat: cleanSurat,
      ayat: inpAyat.trim() || 'Lengkap',
      nilai: clampScore(numericNilai),
      ket: inpKetSurat.trim() || '-',
    };

    const ok = onUpdateData((prev) => {
      const target = prev.santri[currentSantri.nis];
      if (!target) return prev;
      const nextHafalan = editingHafalanId
        ? target.hafalan.map((h) => (h.id === editingHafalanId ? entry : h))
        : [...target.hafalan, entry];
      return {
        ...prev,
        santri: {
          ...prev.santri,
          [currentSantri.nis]: { ...target, hafalan: nextHafalan },
        },
      };
    }, editingHafalanId ? 'Baris hafalan berhasil diperbarui.' : 'Setoran hafalan ditambahkan.');

    if (ok) {
      setEditingHafalanId(null);
      setInpSurat('');
      setInpAyat('');
      setInpNilaiSurat('');
      setInpKetSurat('');
    }
  }

  function handleEditHafalan(h: HafalanEntry) {
    setEditingHafalanId(h.id);
    setInpJuz(h.juz);
    setInpSurat(h.surat);
    setInpAyat(h.ayat);
    setInpNilaiSurat(String(h.nilai));
    setInpKetSurat(h.ket === '-' ? '' : h.ket);
  }

  function handleDeleteHafalan(h: HafalanEntry) {
    if (!currentSantri) return;
    setConfirmState({
      open: true,
      title: `Hapus setoran ${h.surat}?`,
      description: `Setoran ${h.juz} – ${h.surat} (nilai ${h.nilai}) akan dihapus dari rapor ${currentSantri.nama}.`,
      confirmLabel: 'Hapus',
      destructive: true,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        onUpdateData((prev) => {
          const target = prev.santri[currentSantri.nis];
          if (!target) return prev;
          return {
            ...prev,
            santri: {
              ...prev.santri,
              [currentSantri.nis]: {
                ...target,
                hafalan: target.hafalan.filter((item) => item.id !== h.id),
              },
            },
          };
        }, 'Baris hafalan dihapus.');
      },
    });
  }

  function applySaranTemplate(kind: string) {
    setTemplateSaran(kind);
    const firstName = currentSantri?.nama.split(' ')[0] || 'ananda';
    if (kind === 'mumtaz') {
      setSaran(
        `Alhamdulillah, ananda ${firstName} menunjukkan semangat dan konsistensi yang luar biasa dalam menghafal serta menjaga muraja'ah harian. Makhraj dan hukum tajwid sudah sangat baik. Terus pertahankan kedisiplinan muraja'ah bersama ayah dan bunda di rumah agar hafalan semakin mutqin (kuat). Barakallahu fiikum.`
      );
    } else if (kind === 'jayyid') {
      setSaran(
        `Perkembangan hafalan ananda ${firstName} semester ini sangat membanggakan. Ananda cepat dalam menambah hafalan baru, namun perlu lebih teliti pada panjang-pendek bacaan (mad) dan pengulangan ayat-ayat tengah surat. Mohon pendampingan orang tua untuk menyimak muraja'ah minimal 15 menit setiap ba'da Maghrib.`
      );
    } else if (kind === 'motivasi') {
      setSaran(
        `Ananda ${firstName} memiliki potensi besar dalam menghafal Al-Qur'an, namun perlu meningkatkan fokus dan ketenangan saat berada di halaqah. Mari kita bersama-sama membangun rutinitas mendengar murottal dan mengulang surat-surat pendek di rumah secara bertahap tanpa terburu-buru. Tetap semangat menjadi penjaga Al-Qur'an!`
      );
    }
  }

  function handleSaveRaporLengkap() {
    if (!currentSantri) return;
    const nums = [makhraj, shifat, tajwid, fashahah].map(Number);
    if (nums.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) {
      onToast('error', 'Semua nilai Tahsin harus berada pada rentang 0 sampai 100.');
      return;
    }
    const nHadir = Math.max(0, Math.round(Number(hadir) || 0));
    const nSakit = Math.max(0, Math.round(Number(sakit) || 0));
    const nIzin = Math.max(0, Math.round(Number(izin) || 0));
    const nAlpha = Math.max(0, Math.round(Number(alpha) || 0));

    onUpdateData((prev) => {
      const target = prev.santri[currentSantri.nis];
      if (!target) return prev;
      return {
        ...prev,
        santri: {
          ...prev.santri,
          [currentSantri.nis]: {
            ...target,
            semester: semester.trim() || 'Ganjil / 2026–2027',
            tanggalRapor: tanggalRapor.trim() || formatTanggalIndonesia(),
            tahsin: {
              makhraj: clampScore(nums[0]),
              shifat: clampScore(nums[1]),
              tajwid: clampScore(nums[2]),
              fashahah: clampScore(nums[3]),
            },
            tahsinNotes: {
              makhraj: noteMakhraj.trim() || undefined,
              shifat: noteShifat.trim() || undefined,
              tajwid: noteTajwid.trim() || undefined,
              fashahah: noteFashahah.trim() || undefined,
            },
            kehadiran: {
              hadir: nHadir,
              sakit: nSakit,
              izin: nIzin,
              alpha: nAlpha,
              sia: buildSiaString(nSakit, nIzin, nAlpha),
              adab: adab.trim() || 'Sangat Baik (A)',
              ketSikap: ketSikap.trim() || 'Mengikuti kegiatan halaqah dengan baik.',
            },
            saran: saran.trim(),
          },
        },
      };
    }, `Rapor Tahfidz & saran untuk ${currentSantri.nama} berhasil disimpan.`);
  }

  function handleSaveCatatanHarian(e: FormEvent) {
    e.preventDefault();
    if (!currentSantri) return;
    if (!judulHarian.trim() || !detailHarian.trim()) {
      onToast('error', 'Judul dan detail keterangan wajib diisi.');
      return;
    }

    const item: CatatanItem = {
      id: createId(katHarian.slice(0, 1)),
      judul: judulHarian.trim(),
      detail: detailHarian.trim(),
      tanggal: formatTanggalIndonesia(),
      status: katHarian === 'infaq' ? statusInfaq : undefined,
    };

    const ok = onUpdateData((prev) => {
      const target = prev.santri[currentSantri.nis];
      if (!target) return prev;
      return {
        ...prev,
        santri: {
          ...prev.santri,
          [currentSantri.nis]: {
            ...target,
            [katHarian]: [item, ...target[katHarian]],
          },
        },
      };
    }, 'Catatan berhasil ditambahkan ke portal wali santri.');

    if (ok) {
      setJudulHarian('');
      setDetailHarian('');
    }
  }

  function handleDeleteCatatan(kategori: CatatanKategori, item: CatatanItem) {
    if (!currentSantri) return;
    setConfirmState({
      open: true,
      title: 'Hapus catatan ini?',
      description: `"${item.judul}" akan dihapus dari akun ${currentSantri.nama}.`,
      confirmLabel: 'Hapus',
      destructive: true,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        onUpdateData((prev) => {
          const target = prev.santri[currentSantri.nis];
          if (!target) return prev;
          return {
            ...prev,
            santri: {
              ...prev.santri,
              [currentSantri.nis]: {
                ...target,
                [kategori]: target[kategori].filter((c) => c.id !== item.id),
              },
            },
          };
        }, 'Catatan berhasil dihapus.');
      },
    });
  }

  async function handleUploadFotoSantri(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !currentSantri) return;
    try {
      const base64 = await kompresGambar(file, 320);
      onUpdateData((prev) => {
        const target = prev.santri[currentSantri.nis];
        if (!target) return prev;
        return {
          ...prev,
          santri: {
            ...prev.santri,
            [currentSantri.nis]: { ...target, foto: base64 },
          },
        };
      }, `Foto resmi ${currentSantri.nama} berhasil diperbarui.`);
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  }

  async function handleUploadLogo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const base64 = await kompresGambar(file, 260);
      onUpdateData((prev) => ({ ...prev, logoYayasan: base64 }), 'Logo lembaga untuk kop rapor berhasil diperbarui.');
    } catch (err) {
      onToast('error', (err as Error).message);
    }
  }

  function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseBackupJsonText(String(reader.result));
        setPendingBackup(parsed);
      } catch (err) {
        onToast('error', (err as Error).message || 'File backup JSON tidak valid atau rusak.');
      }
    };
    reader.readAsText(file);
  }

  function handleConfirmImportBackup(mode: 'merge' | 'replace') {
    if (!pendingBackup) return;
    const backup = pendingBackup;
    setPendingBackup(null);
    onUpdateData(
      (prev) => applyImportedBackup(prev, backup, mode, false),
      mode === 'merge'
        ? 'Data backup JSON berhasil digabungkan.'
        : 'Data lokal berhasil diperbarui dari backup JSON.'
    );
  }

  function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    onUpdateData((prev) => ({
      ...prev,
      settings: {
        ...settingsForm,
        waUtama: settingsForm.waUtama.replace(/\D/g, '') || prev.settings.waUtama,
        adminUser: prev.settings.adminUser,
        adminPass: prev.settings.adminPass,
        superAdminUser: prev.settings.superAdminUser,
        superAdminPass: prev.settings.superAdminPass,
      },
    }), 'Pengaturan lembaga berhasil disimpan.');
  }

  const filteredSantri = santriKeys
    .map((k) => data.santri[k])
    .filter((s) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.nis.toLowerCase().includes(q) ||
        s.nama.toLowerCase().includes(q) ||
        s.kelas.toLowerCase().includes(q) ||
        s.wali.toLowerCase().includes(q)
      );
    });

  // LOGIN SCREEN FOR ADMIN
  if (!isAdminLoggedIn) {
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

        <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-emerald-900">Panel Admin Ustadz</h2>
          <p className="mt-1 text-sm text-slate-600">
            Masuk untuk mengelola akun NIS santri, mengisi rapor tahfidz, catatan harian, dan foto resmi.
          </p>

          <form onSubmit={handleAdminLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="adminUser" className="mb-1 block text-sm font-semibold text-slate-700">
                ID Admin Ustadz
              </label>
              <input
                id="adminUser"
                type="text"
                autoComplete="username"
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                placeholder="Masukkan ID Ustadz"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="adminPass" className="mb-1 block text-sm font-semibold text-slate-700">
                Kata Sandi Admin
              </label>
              <div className="relative">
                <input
                  id="adminPass"
                  type={showAdminPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-11 pl-3.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPass((v) => !v)}
                  aria-label={showAdminPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100"
                >
                  {showAdminPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Masuk Panel Admin
            </button>
          </form>

          <p className="mt-4 text-xs text-slate-500">
            Akun login Ustadz/Ustadzah dibuat dan dikelola oleh pengelola lembaga.
          </p>
        </section>
      </div>
    );
  }

  const subTabs: Array<{ id: AdminSubTab; label: string; icon: typeof Users }> = [
    { id: 'akun', label: 'Akun NIS', icon: Users },
    { id: 'rapor', label: 'Rapor & Saran', icon: BookOpen },
    { id: 'harian', label: 'Absensi / Infaq / Pesan', icon: MessageSquarePlus },
    { id: 'foto', label: 'Foto & Logo', icon: ImagePlus },
    { id: 'ramadhan', label: 'Ramadhan 2027', icon: CalendarDays },
    { id: 'berita', label: 'Berita & Info', icon: Newspaper },
    { id: 'ustadz', label: 'Ustadz/Ustadzah', icon: UserCheck },
    { id: 'data', label: 'PPDB & Backup', icon: Database },
  ];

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
          onClick={() => {
            onAdminLogout();
            onToast('info', 'Anda telah keluar dari Panel Admin Ustadz.');
          }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Keluar Admin
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-emerald-900">Panel Admin Ustadz</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {currentAdminName ? (
                <>
                  Masuk sebagai <strong className="text-emerald-800">{currentAdminName}</strong> ·{' '}
                </>
              ) : null}
              Kelola {santriKeys.length} akun santri aktif · {data.ppdbList.length} pendaftaran PPDB tersimpan.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5">
          {subTabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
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

        {/* SUB-TAB 1: AKUN NIS */}
        {subTab === 'akun' && (
          <div className="mt-6 space-y-8">
            <form onSubmit={handleSaveAkun} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {editingNis ? `Edit Akun Santri (NIS ${editingNis})` : 'Tambah Akun NIS Santri Baru'}
                </h3>
                {editingNis && (
                  <button
                    type="button"
                    onClick={resetAccountForm}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nomor Induk Santri (NIS) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingNis)}
                    value={formNis}
                    onChange={(e) => setFormNis(e.target.value)}
                    placeholder="Contoh: 2026003"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Password Login Orang Tua *
                  </label>
                  <input
                    type="text"
                    required
                    value={formPass}
                    onChange={(e) => setFormPass(e.target.value)}
                    placeholder="Minimal 4 karakter"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Lengkap Santri *
                  </label>
                  <input
                    type="text"
                    required
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                    placeholder="Nama lengkap anak"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kelas / Jenjang
                  </label>
                  <select
                    value={formKelas}
                    onChange={(e) => setFormKelas(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {KELAS_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Orang Tua / Wali
                  </label>
                  <input
                    type="text"
                    value={formWali}
                    onChange={(e) => setFormWali(e.target.value)}
                    placeholder="Nama wali santri"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Ustadz/Ustadzah Pembimbing
                  </label>
                  <input
                    type="text"
                    value={formPembimbing}
                    onChange={(e) => setFormPembimbing(e.target.value)}
                    placeholder="Ust. Sulhan, S.Pd.I"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                {editingNis ? <Save className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                {editingNis ? 'Simpan Perubahan Akun' : 'Buat Akun NIS Santri'}
              </button>
            </form>

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold text-slate-900">
                  Daftar Akun NIS Terdaftar ({filteredSantri.length})
                </h3>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari NIS atau nama..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              {filteredSantri.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  {santriKeys.length === 0
                    ? 'Belum ada akun santri yang terdaftar. Tambahkan melalui formulir di atas.'
                    : 'Tidak ada akun santri yang cocok dengan pencarian.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                  {filteredSantri.map((s) => (
                    <div
                      key={s.nis}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={s.foto || DEFAULT_AVATAR}
                          alt={s.nama}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            <span className="font-mono tabular-nums text-emerald-800">{s.nis}</span> · {s.nama}
                          </p>
                          <p className="text-xs text-slate-600">
                            {s.kelas} · Wali: {s.wali} · Sandi: <code className="font-mono">{s.pass}</code>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditAkun(s)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDeleteAkun(s)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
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
          </div>
        )}

        {/* SUB-TAB 2: RAPOR & SARAN */}
        {subTab === 'rapor' && (
          <div className="mt-6 space-y-6">
            {santriKeys.length > 0 && (
              <div>
                <label htmlFor="selectSantriRapor" className="mb-1 block text-sm font-semibold text-slate-700">
                  Pilih Santri (NIS)
                </label>
                <select
                  id="selectSantriRapor"
                  value={selectedNis}
                  onChange={(e) => setSelectedNis(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 sm:max-w-md"
                >
                  {santriKeys.map((k) => (
                    <option key={k} value={k}>
                      {data.santri[k].nis} — {data.santri[k].nama}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!currentSantri ? (
              <p className="text-sm text-slate-500">Tambahkan akun santri terlebih dahulu di menu Akun NIS.</p>
            ) : (
              <>
                {/* A. Hafalan */}
                <form
                  onSubmit={handleSaveHafalan}
                  className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      A. {editingHafalanId ? 'Edit Setoran Hafalan' : 'Tambah Setoran Hafalan'}
                    </h3>
                    {editingHafalanId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHafalanId(null);
                          setInpSurat('');
                          setInpAyat('');
                          setInpNilaiSurat('');
                          setInpKetSurat('');
                        }}
                        className="text-xs font-semibold text-slate-600 hover:underline"
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Juz</label>
                      <input
                        type="text"
                        value={inpJuz}
                        onChange={(e) => setInpJuz(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Nama Surat *</label>
                      <input
                        type="text"
                        required
                        value={inpSurat}
                        onChange={(e) => setInpSurat(e.target.value)}
                        placeholder="Al-Infithar"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Ayat</label>
                      <input
                        type="text"
                        value={inpAyat}
                        onChange={(e) => setInpAyat(e.target.value)}
                        placeholder="1 – 19"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Nilai (0–100) *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        max={100}
                        value={inpNilaiSurat}
                        onChange={(e) => setInpNilaiSurat(e.target.value)}
                        placeholder="92"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Keterangan</label>
                      <input
                        type="text"
                        value={inpKetSurat}
                        onChange={(e) => setInpKetSurat(e.target.value)}
                        placeholder="Lancar, tajwid baik"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    {editingHafalanId ? 'Simpan Perubahan Baris' : '+ Tambah Baris Hafalan'}
                  </button>

                  {currentSantri.hafalan.length > 0 && (
                    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                      <table className="w-full min-w-[540px] border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700">
                            <th className="px-3 py-2 text-left">Surat</th>
                            <th className="px-3 py-2 text-center">Juz</th>
                            <th className="px-3 py-2 text-center">Ayat</th>
                            <th className="px-3 py-2 text-center">Nilai</th>
                            <th className="px-3 py-2 text-center">Predikat</th>
                            <th className="px-3 py-2 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {currentSantri.hafalan.map((h) => (
                            <tr key={h.id}>
                              <td className="px-3 py-2 font-semibold text-slate-900">{h.surat}</td>
                              <td className="px-3 py-2 text-center text-slate-600">{h.juz}</td>
                              <td className="px-3 py-2 text-center tabular-nums text-slate-600">{h.ayat}</td>
                              <td className="px-3 py-2 text-center font-mono font-bold tabular-nums">{h.nilai}</td>
                              <td className="px-3 py-2 text-center text-slate-700">{hitungPredikat(h.nilai)}</td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleEditHafalan(h)}
                                  className="mr-2 font-semibold text-emerald-700 hover:underline"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteHafalan(h)}
                                  className="font-semibold text-red-600 hover:underline"
                                >
                                  Hapus
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </form>

                {/* B. Tahsin */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="text-base font-bold text-slate-900">
                    B. Penilaian Kualitas Bacaan (Tahsin & Tajwid)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      { label: 'Makharijul Huruf', val: makhraj, setVal: setMakhraj, note: noteMakhraj, setNote: setNoteMakhraj },
                      { label: 'Shifatul Huruf', val: shifat, setVal: setShifat, note: noteShifat, setNote: setNoteShifat },
                      { label: 'Ahkamul Tajwid', val: tajwid, setVal: setTajwid, note: noteTajwid, setNote: setNoteTajwid },
                      { label: 'Fashahah & Kelancaran', val: fashahah, setVal: setFashahah, note: noteFashahah, setNote: setNoteFashahah },
                    ].map((item) => (
                      <div key={item.label} className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">{item.label}</label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={item.val}
                            onChange={(e) => item.setVal(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-slate-700">Catatan (opsional)</label>
                          <input
                            type="text"
                            value={item.note}
                            onChange={(e) => item.setNote(e.target.value)}
                            placeholder="Kosongkan untuk evaluasi otomatis"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* C. Kehadiran, Adab & Saran */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="text-base font-bold text-slate-900">
                    C. Kehadiran, Adab, Tanggal Cetak & Saran Ustadz
                  </h3>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Hadir (Hari)</label>
                      <input
                        type="number"
                        min={0}
                        value={hadir}
                        onChange={(e) => setHadir(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Sakit (Hari)</label>
                      <input
                        type="number"
                        min={0}
                        value={sakit}
                        onChange={(e) => setSakit(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Izin (Hari)</label>
                      <input
                        type="number"
                        min={0}
                        value={izin}
                        onChange={(e) => setIzin(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Alpha (Hari)</label>
                      <input
                        type="number"
                        min={0}
                        value={alpha}
                        onChange={(e) => setAlpha(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Predikat Adab & Sikap</label>
                      <input
                        type="text"
                        value={adab}
                        onChange={(e) => setAdab(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Semester / Tahun Ajaran</label>
                      <input
                        type="text"
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Tanggal Cetak Rapor</label>
                      <input
                        type="text"
                        value={tanggalRapor}
                        onChange={(e) => setTanggalRapor(e.target.value)}
                        placeholder="30 Desember 2026"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Keterangan Sikap & Adab Halaqah
                    </label>
                    <textarea
                      rows={2}
                      value={ketSikap}
                      onChange={(e) => setKetSikap(e.target.value)}
                      placeholder="Contoh: Tertib membawa mushaf, menjaga wudhu, dan menyimak teman."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Template Cepat Saran Ustadz (Otomatis menyertakan nama santri)
                    </label>
                    <select
                      value={templateSaran}
                      onChange={(e) => applySaranTemplate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">— Pilih template otomatis atau tulis manual di bawah —</option>
                      <option value="mumtaz">Opsi A: Berprestasi (Predikat Mumtaz)</option>
                      <option value="jayyid">Opsi B: Berkembang Baik (Predikat Jayyid Jiddan)</option>
                      <option value="motivasi">Opsi C: Butuh Motivasi & Pendampingan Rutin</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Teks Saran & Catatan Ustadz Pembimbing
                    </label>
                    <textarea
                      rows={4}
                      value={saran}
                      onChange={(e) => setSaran(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveRaporLengkap}
                    className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-center text-sm font-bold text-slate-950 transition hover:bg-amber-400 sm:w-auto sm:px-5"
                  >
                    <Save className="h-4 w-4" />
                    Simpan Perubahan Rapor ke Akun Santri
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* SUB-TAB 3: ABSENSI, INFAQ & BUKU PENGHUBUNG */}
        {subTab === 'harian' && (
          <div className="mt-6 space-y-6">
            {santriKeys.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                Tambahkan akun santri terlebih dahulu di menu Akun NIS untuk mengisi absensi, status infaq, atau buku penghubung.
              </p>
            ) : (
            <>
            <form
              onSubmit={handleSaveCatatanHarian}
              className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Pilih Santri (NIS)</label>
                  <select
                    value={selectedNis}
                    onChange={(e) => setSelectedNis(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {santriKeys.map((k) => (
                      <option key={k} value={k}>
                        {data.santri[k].nis} — {data.santri[k].nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Kategori Laporan</label>
                  <select
                    value={katHarian}
                    onChange={(e) => setKatHarian(e.target.value as CatatanKategori)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="absensi">Absensi & Jurnal Adab Harian</option>
                    <option value="infaq">Status Pembayaran Infaq / SPP</option>
                    <option value="penghubung">Catatan Buku Penghubung</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className={katHarian === 'infaq' ? 'sm:col-span-2' : 'sm:col-span-3'}>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Judul / Ringkasan *</label>
                  <input
                    type="text"
                    required
                    value={judulHarian}
                    onChange={(e) => setJudulHarian(e.target.value)}
                    placeholder="Contoh: Infaq Bulan Januari 2027"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                {katHarian === 'infaq' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Status Pembayaran</label>
                    <select
                      value={statusInfaq}
                      onChange={(e) => setStatusInfaq(e.target.value as 'Lunas' | 'Belum Lunas')}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Lunas">Lunas</option>
                      <option value="Belum Lunas">Belum Lunas</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Detail Keterangan *</label>
                <textarea
                  rows={3}
                  required
                  value={detailHarian}
                  onChange={(e) => setDetailHarian(e.target.value)}
                  placeholder="Contoh: Alhamdulillah lunas diterima bendahara (Rp 250.000)."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                + Simpan ke Akun Wali Santri
              </button>
            </form>

            {currentSantri && (
              <div>
                <h3 className="mb-3 text-base font-bold text-slate-900">
                  Riwayat {katHarian === 'absensi' ? 'Absensi & Adab' : katHarian === 'infaq' ? 'Status Infaq' : 'Buku Penghubung'} — {currentSantri.nama}
                </h3>
                {currentSantri[katHarian].length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                    Belum ada catatan pada kategori ini.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                    {currentSantri[katHarian].map((c) => (
                      <div key={c.id} className="flex items-start justify-between gap-4 p-4">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {c.judul}{' '}
                            {c.status && (
                              <span
                                className={`ml-1 text-xs font-semibold ${
                                  c.status === 'Lunas' ? 'text-emerald-700' : 'text-amber-700'
                                }`}
                              >
                                · {c.status}
                              </span>
                            )}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">{c.detail}</p>
                          {c.tanggal && <p className="mt-1 text-xs text-slate-400">{c.tanggal}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCatatan(katHarian, c)}
                          className="shrink-0 rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          aria-label={`Hapus ${c.judul}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            </>
            )}
          </div>
        )}

        {/* SUB-TAB 4: FOTO & LOGO */}
        {subTab === 'foto' && (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-base font-bold text-slate-900">1. Foto Pribadi Santri</h3>
              <p className="mt-1 text-xs text-slate-600">
                Dikompres otomatis agar hemat penyimpanan browser (JPG/PNG/WebP).
              </p>

              {santriKeys.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500">
                  Belum ada akun santri terdaftar. Tambahkan santri terlebih dahulu di menu Akun NIS.
                </p>
              ) : (
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Pilih Santri (NIS)</label>
                  <select
                    value={selectedNis}
                    onChange={(e) => setSelectedNis(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {santriKeys.map((k) => (
                      <option key={k} value={k}>
                        {data.santri[k].nis} — {data.santri[k].nama}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {currentSantri && (
                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={currentSantri.foto || DEFAULT_AVATAR}
                    alt={currentSantri.nama}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 rounded-full border-2 border-emerald-700 bg-white object-cover"
                  />
                  <div className="space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800">
                      <Upload className="h-3.5 w-3.5" />
                      Unggah Foto
                      <input type="file" accept="image/*" onChange={handleUploadFotoSantri} className="sr-only" />
                    </label>
                    {currentSantri.foto && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateData((prev) => ({
                              ...prev,
                              santri: {
                                ...prev.santri,
                                [currentSantri.nis]: { ...prev.santri[currentSantri.nis], foto: undefined },
                              },
                            }), 'Foto santri dikembalikan ke default.')
                          }
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Reset ke Avatar Default
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-base font-bold text-slate-900">2. Logo Resmi Lembaga</h3>
              <p className="mt-1 text-xs text-slate-600">
                Digunakan pada kop lembar Rapor Tahfidz dan halaman beranda. Transparansi PNG/WebP dipertahankan.
              </p>

              <div className="mt-6 flex items-center gap-4">
                <img
                  src={data.logoYayasan || DEFAULT_LOGO}
                  alt="Logo Lembaga"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = LOGO_FALLBACK_SVG;
                  }}
                  className="h-20 w-20 shrink-0 rounded-xl border border-amber-500/40 bg-black object-contain p-1.5"
                />
                <div className="space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800">
                    <Upload className="h-3.5 w-3.5" />
                    Unggah Logo
                    <input type="file" accept="image/*" onChange={handleUploadLogo} className="sr-only" />
                  </label>
                  {data.logoYayasan && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateData((prev) => ({ ...prev, logoYayasan: undefined }), 'Logo dikembalikan ke default.')
                        }
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Reset ke Logo Default
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 5: PPDB, SETTINGS & BACKUP */}
        {subTab === 'data' && (
          <div className="mt-6 space-y-8">
            {/* PPDB submissions */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-emerald-700" />
                <h3 className="text-base font-bold text-slate-900">
                  Pendaftaran PPDB Masuk ({data.ppdbList.length})
                </h3>
              </div>
              {data.ppdbList.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  Belum ada formulir PPDB yang dikirim dari browser ini.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                  {data.ppdbList.map((p) => {
                    const cleanWa = p.telepon.replace(/\D/g, '');
                    const intlWa = cleanWa.startsWith('0') ? `62${cleanWa.slice(1)}` : cleanWa;
                    return (
                      <div key={p.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {p.nama}{' '}
                            {p.usia && <span className="font-normal text-slate-600">({p.usia} th)</span>}
                          </p>
                          <p className="text-xs text-slate-600">
                            {p.jenjang} · Wali: {p.wali} · {p.tanggal}
                          </p>
                          {(p.telepon || p.alamat || p.catatan) && (
                            <p className="mt-1 text-xs text-slate-500">
                              {[p.telepon && `WA: ${p.telepon}`, p.alamat, p.catatan].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {intlWa && (
                            <a
                              href={`https://wa.me/${intlWa}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                            >
                              Hubungi WA
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNis(null);
                              setFormNis('');
                              setFormPass('');
                              setFormNama(p.nama);
                              setFormWali(p.wali);
                              setSubTab('akun');
                              onToast('info', 'Data calon santri disalin ke formulir Akun NIS baru.');
                            }}
                            className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Buat NIS
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateData((prev) => ({
                                ...prev,
                                ppdbList: prev.ppdbList.filter((item) => item.id !== p.id),
                              }), 'Entri PPDB dihapus.')
                            }
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            aria-label={`Hapus ${p.nama}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Institution Settings */}
            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <h3 className="text-base font-bold text-slate-900">Pengaturan Identitas Kop &amp; PPDB</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Kepala Sekolah / Pimpinan Lembaga (TTD Rapor)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.pimpinanYayasan}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, pimpinanYayasan: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">NPSN</label>
                  <input
                    type="text"
                    value={settingsForm.npsn}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, npsn: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Alamat Lengkap Kop Rapor</label>
                  <input
                    type="text"
                    value={settingsForm.alamatYayasan}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, alamatYayasan: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    No. WhatsApp Utama PPDB (format 628xxx)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.waUtama}
                    onChange={(e) => setSettingsForm((s) => ({ ...s, waUtama: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <Save className="h-4 w-4" />
                Simpan Pengaturan
              </button>
            </form>

            {/* Backup & Restore */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-base font-bold text-slate-900">Backup &amp; Pemulihan Data (JSON)</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Data disimpan di perangkat lokal. Gunakan <strong>Ekspor Backup Penuh</strong> untuk arsip/pindah perangkat, atau <strong>Ekspor Sinkron Wali</strong> untuk dibagikan ke wali santri (tanpa akun Ustadz dan tanpa data PPDB).
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    exportDataJson(data, 'full');
                    onToast('success', 'File backup penuh JSON berhasil diunduh.');
                  }}
                  className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-800 sm:w-auto"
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
                  className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2.5 text-center text-sm font-bold text-neutral-950 hover:bg-amber-300 sm:w-auto"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  Ekspor Sinkron Wali (JSON)
                </button>

                <label className="inline-flex w-full max-w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto">
                  <Upload className="h-4 w-4 shrink-0" />
                  Impor Backup JSON
                  <input type="file" accept="application/json,.json" onChange={handleImportJson} className="sr-only" />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      open: true,
                      title: 'Hapus seluruh data lokal?',
                      description:
                        'Semua akun santri, foto, perubahan rapor, kegiatan, dan data PPDB pada browser ini akan dikosongkan. Pastikan Anda sudah menyimpan backup JSON terlebih dahulu.',
                      confirmLabel: 'Reset Data Lokal',
                      destructive: true,
                      onConfirm: () => {
                        setConfirmState((prev) => ({ ...prev, open: false }));
                        onResetAllData();
                      },
                    })
                  }
                  className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-red-700 hover:bg-red-50 sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  Reset Data Lokal
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB RAMADHAN 2027 */}
        {subTab === 'ramadhan' && (
          <AdminRamadhanSection
            data={data}
            onUpdateData={onUpdateData}
            onRequestConfirm={(opts) => setConfirmState({ ...opts, open: true })}
            onToast={onToast}
          />
        )}

        {/* SUB-TAB INFORMASI & BERITA */}
        {subTab === 'berita' && (
          <AdminBeritaSection
            data={data}
            onUpdateData={onUpdateData}
            onRequestConfirm={(opts) => setConfirmState({ ...opts, open: true })}
            onToast={onToast}
          />
        )}

        {/* SUB-TAB PROFIL USTADZ / USTADZAH */}
        {subTab === 'ustadz' && (
          <AdminUstadzSection
            data={data}
            onUpdateData={onUpdateData}
            onRequestConfirm={(opts) => setConfirmState({ ...opts, open: true })}
            onToast={onToast}
          />
        )}
      </section>

      <JsonBackupModal
        backup={pendingBackup}
        allowAuthOverwrite={false}
        onCancel={() => setPendingBackup(null)}
        onConfirm={handleConfirmImportBackup}
      />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        destructive={confirmState.destructive}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
