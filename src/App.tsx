import { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AdminPanelView, AdminSubTab } from './components/AdminPanelView';
import { BerandaView } from './components/BerandaView';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { LaporanSantriView } from './components/LaporanSantriView';
import { LoginWaliView } from './components/LoginWaliView';
import { InformasiBeritaView } from './components/InformasiBeritaView';
import { PpdbView } from './components/PpdbView';
import { ProgramPendidikanView } from './components/ProgramPendidikanView';
import { ProfilView } from './components/PublicViews';
import { RamadhanView } from './components/RamadhanView';
import { SuperAdminView } from './components/SuperAdminView';
import { SurahView } from './components/SurahView';
import { ToastBanner } from './components/Toast';
import { DEFAULT_LOGO, LOGO_FALLBACK_SVG, defaultData, loadAppData, saveAppData } from './lib/storage';
import { AppData, LaporanTab, PageId, PpdbEntry, ToastKind, ToastMessage } from './types';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [page, setPage] = useState<PageId>('beranda');
  const [activeLaporanTab, setActiveLaporanTab] = useState<LaporanTab>('rapor');
  const [currentNis, setCurrentNis] = useState<string | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentAdminName, setCurrentAdminName] = useState<string | undefined>(undefined);
  const [isSuperAdminLoggedIn, setIsSuperAdminLoggedIn] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminSubTab | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const logoTapCountRef = useRef(0);
  const logoLastTapRef = useRef(0);

  const showToast = useCallback((kind: ToastKind, text: string) => {
    setToast({ id: Date.now(), kind, text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Automatically log out guardian if their account was deleted by admin
  useEffect(() => {
    if (currentNis && !data.santri[currentNis]) {
      setCurrentNis(null);
      if (page === 'laporanSantri') setPage('beranda');
    }
  }, [currentNis, data.santri, page]);

  const navigate = useCallback((target: PageId) => {
    setPage(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleLogoTap = useCallback(() => {
    const now = Date.now();
    if (now - logoLastTapRef.current > 2500) {
      logoTapCountRef.current = 1;
    } else {
      logoTapCountRef.current += 1;
    }
    logoLastTapRef.current = now;
    if (logoTapCountRef.current >= 5) {
      logoTapCountRef.current = 0;
      navigate('superAdmin');
    }
  }, [navigate]);

  const openSantriTab = useCallback(
    (tab: LaporanTab) => {
      setMobileMenuOpen(false);
      if (!currentNis || !data.santri[currentNis]) {
        showToast('info', 'Silakan login menggunakan Nomor Induk Santri (NIS) terlebih dahulu.');
        setActiveLaporanTab(tab);
        navigate('loginWali');
        return;
      }
      setActiveLaporanTab(tab);
      navigate('laporanSantri');
    },
    [currentNis, data.santri, navigate, showToast]
  );

  const dataRef = useRef<AppData>(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const handleUpdateData = useCallback(
    (updater: (prev: AppData) => AppData, successMessage?: string): boolean => {
      const computed = updater(dataRef.current);
      const res = saveAppData(computed);
      if (!res.ok) {
        showToast('error', res.error);
        return false;
      }
      dataRef.current = computed;
      setData(computed);
      if (successMessage) {
        showToast('success', successMessage);
      }
      return true;
    },
    [showToast]
  );

  const handleResetAllData = useCallback(() => {
    const freshData: AppData = {
      ...defaultData,
      settings: {
        ...defaultData.settings,
        superAdminUser: dataRef.current.settings.superAdminUser,
        superAdminPass: dataRef.current.settings.superAdminPass,
      },
      ustadzAccounts: dataRef.current.ustadzAccounts,
    };
    const res = saveAppData(freshData);
    if (res.ok) {
      dataRef.current = freshData;
      setData(freshData);
      setCurrentNis(null);
      showToast('success', 'Seluruh data lokal berhasil dikosongkan.');
    } else {
      showToast('error', res.error);
    }
  }, [showToast]);

  const handleSavePpdb = useCallback(
    (entry: PpdbEntry) => {
      handleUpdateData((prev) => ({
        ...prev,
        ppdbList: [entry, ...prev.ppdbList],
      }));
    },
    [handleUpdateData]
  );

  const handleResetPassword = useCallback(
    (nis: string, newPass: string) => {
      handleUpdateData((prev) => {
        const target = prev.santri[nis];
        if (!target) return prev;
        return {
          ...prev,
          santri: {
            ...prev.santri,
            [nis]: { ...target, pass: newPass },
          },
        };
      }, 'Kata sandi berhasil diperbarui. Silakan login dengan kata sandi baru.');
    },
    [handleUpdateData]
  );

  const currentSantri = currentNis ? data.santri[currentNis] || null : null;

  const navItems: Array<{ label: string; id: PageId }> = [
    { label: 'Beranda', id: 'beranda' },
    { label: 'Ramadhan', id: 'program' },
    { label: 'Program', id: 'adzan' },
    { label: 'Surat', id: 'surah' },
    { label: 'PPDB', id: 'ppdb' },
  ];

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Top Navigation Bar (Clean 3-Zone Contract, hidden on print) */}
      <header className="no-print sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6">
          {/* Zone 1: Logo (5-tap secret Super Admin entry) + brand wordmark */}
          <div className="flex min-w-0 flex-1 items-center gap-2.5 md:flex-none">
            <button
              type="button"
              onClick={handleLogoTap}
              aria-label="Logo Kampoeng Tahfidz Cilik"
              className="shrink-0 overflow-hidden rounded-lg border border-amber-400/50 bg-black p-0.5 transition active:scale-95"
            >
              <img
                src={data.logoYayasan || DEFAULT_LOGO}
                alt="Logo Kampoeng Tahfidz Cilik"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = LOGO_FALLBACK_SVG;
                }}
                className="h-8 w-8 rounded-md bg-black object-contain"
              />
            </button>
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="min-w-0 truncate text-left text-sm font-extrabold tracking-tight text-emerald-900 transition hover:text-emerald-700 sm:text-lg"
            >
              Kampoeng Tahfidz Cilik
            </button>
          </div>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`whitespace-nowrap shrink-0 text-sm font-medium transition ${
                    active
                      ? 'font-semibold text-emerald-800 underline decoration-emerald-600 decoration-2 underline-offset-8'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action + mobile menu button */}
          <div className="flex shrink-0 items-center gap-2">
            {currentSantri ? (
              <button
                type="button"
                onClick={() => {
                  setCurrentNis(null);
                  navigate('beranda');
                  showToast('info', 'Anda telah keluar dari akun wali santri.');
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 sm:text-sm"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('loginWali')}
                className="whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 sm:text-sm"
              >
                Login Wali
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-emerald-50 font-semibold text-emerald-900'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full min-w-0 max-w-5xl flex-1 overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8">
        {page === 'beranda' && (
          <BerandaView
            currentSantri={currentSantri}
            settings={data.settings}
            logoSrc={data.logoYayasan || DEFAULT_LOGO}
            onNavigate={navigate}
            onOpenSantriTab={openSantriTab}
            onLogout={() => {
              setCurrentNis(null);
              showToast('info', 'Anda telah keluar dari akun wali santri.');
            }}
            onLogoTap={handleLogoTap}
          />
        )}

        {page === 'ppdb' && (
          <PpdbView
            settings={data.settings}
            onBack={() => navigate('beranda')}
            onSavePpdb={handleSavePpdb}
            onToast={showToast}
          />
        )}

        {page === 'prestasi' && (
          <InformasiBeritaView
            items={data.beritaList}
            onBack={() => navigate('beranda')}
            onOpenAdminBerita={() => {
              setAdminInitialTab('berita');
              navigate('adminPanel');
            }}
          />
        )}

        {page === 'program' && (
          <RamadhanView
            activities={data.ramadhanActivities}
            calendar={data.ramadhanCalendar}
            startDate={data.ramadhanStartDate}
            onBack={() => navigate('beranda')}
            onOpenAdminRamadhan={() => {
              setAdminInitialTab('ramadhan');
              navigate('adminPanel');
            }}
          />
        )}

        {page === 'profil' && (
          <ProfilView
            settings={data.settings}
            ustadzList={data.ustadzList}
            onBack={() => navigate('beranda')}
            onOpenAdminUstadz={() => {
              setAdminInitialTab('ustadz');
              navigate('adminPanel');
            }}
          />
        )}

        {page === 'loginWali' && (
          <LoginWaliView
            santriMap={data.santri}
            onBack={() => navigate('beranda')}
            onLoginSuccess={(nis) => {
              setCurrentNis(nis);
              showToast('success', `Selamat datang, wali dari ${data.santri[nis].nama}.`);
              navigate('laporanSantri');
            }}
            onResetPassword={handleResetPassword}
            onToast={showToast}
          />
        )}

        {page === 'laporanSantri' && currentSantri && (
          <LaporanSantriView
            santri={currentSantri}
            activeTab={activeLaporanTab}
            logoYayasan={data.logoYayasan}
            settings={data.settings}
            onBack={() => navigate('beranda')}
            onTabChange={setActiveLaporanTab}
          />
        )}

        {page === 'adzan' && (
          <ProgramPendidikanView
            onBack={() => navigate('beranda')}
            onOpenPpdb={() => navigate('ppdb')}
          />
        )}

        {page === 'surah' && <SurahView onBack={() => navigate('beranda')} />}

        {page === 'adminPanel' && (
          <AdminPanelView
            data={data}
            isAdminLoggedIn={isAdminLoggedIn}
            currentAdminName={currentAdminName}
            initialSubTab={adminInitialTab}
            onAdminLogin={(name) => {
              setIsAdminLoggedIn(true);
              setCurrentAdminName(name);
            }}
            onAdminLogout={() => {
              setIsAdminLoggedIn(false);
              setCurrentAdminName(undefined);
            }}
            onUpdateData={handleUpdateData}
            onResetAllData={handleResetAllData}
            onBack={() => {
              setAdminInitialTab(undefined);
              navigate('beranda');
            }}
            onToast={showToast}
          />
        )}

        {page === 'superAdmin' && (
          <SuperAdminView
            data={data}
            isSuperAdminLoggedIn={isSuperAdminLoggedIn}
            onSuperAdminLogin={() => setIsSuperAdminLoggedIn(true)}
            onSuperAdminLogout={() => setIsSuperAdminLoggedIn(false)}
            onOpenAdminAsSuper={() => {
              setIsAdminLoggedIn(true);
              setCurrentAdminName('Super Admin');
              setAdminInitialTab('akun');
              navigate('adminPanel');
            }}
            onUpdateData={handleUpdateData}
            onBack={() => navigate('beranda')}
            onToast={showToast}
          />
        )}
      </main>

      {/* Footer (hidden on print) */}
      <footer className="no-print border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-600 sm:text-sm">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          Aplikasi ini dikembangkan oleh <span className="amanda-cmyk-shine">AmandaStudio</span> Bekasi
        </div>
      </footer>

      {page === 'beranda' && <FloatingWhatsApp />}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
