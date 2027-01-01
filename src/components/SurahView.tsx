import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Minus, Plus, RefreshCw } from 'lucide-react';

interface SurahViewProps {
  onBack: () => void;
}

interface SurahAyat {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
}

interface SurahData {
  nomor: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
  tempatTurun: string;
  audioFull?: Record<string, string>;
  ayat: SurahAyat[];
}

const SURAH_LIST = [
  { no: 56, label: "Al-Waqi'ah (56)" },
  { no: 36, label: 'Yaasiin (36)' },
  { no: 55, label: 'Ar-Rahman (55)' },
  { no: 18, label: 'Al-Kahfi (18)' },
  { no: 67, label: 'Al-Mulk (67)' },
  { no: 1, label: 'Al-Fatihah (1)' },
];

export function SurahView({ onBack }: SurahViewProps) {
  const [selectedNo, setSelectedNo] = useState<number>(56);
  const [surahData, setSurahData] = useState<SurahData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<boolean>(false);
  const [showLatin, setShowLatin] = useState<boolean>(true);
  const [showTranslation, setShowTranslation] = useState<boolean>(true);
  const [arabicSize, setArabicSize] = useState<number>(28);

  const cacheRef = useRef<Record<number, SurahData>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchSurah = useCallback(async (no: number, signal?: AbortSignal) => {
    setAudioError(false);
    if (cacheRef.current[no]) {
      setSurahData(cacheRef.current[no]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setSurahData(null);
    try {
      const res = await fetch(`https://equran.id/api/v2/surat/${no}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json?.data) throw new Error('Data surat kosong.');
      cacheRef.current[no] = json.data;
      setSurahData(json.data);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(
        'Gagal memuat teks ayat. Pastikan perangkat terhubung ke internet lalu tekan Muat Ulang.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchSurah(selectedNo, controller.signal);
    return () => controller.abort();
  }, [selectedNo, fetchSurah]);

  const audioUrl =
    surahData?.audioFull?.['05'] ||
    (surahData?.audioFull ? Object.values(surahData.audioFull)[0] : '') ||
    '';

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      if (audioUrl) {
        audioRef.current.load();
      }
    }
  }, [audioUrl]);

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
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-emerald-900">Surat Pilihan Al-Qur’an</h2>
            <p className="mt-1 text-sm text-slate-600">
              Bacaan teks Arab (Utsmani), transliterasi Latin, terjemahan Bahasa Indonesia, serta murottal.
            </p>
          </div>
          {error && (
            <button
              type="button"
              onClick={() => fetchSurah(selectedNo)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Muat Ulang
            </button>
          )}
        </div>

        {/* Surah Selector Tabs */}
        <div
          role="tablist"
          aria-label="Pilih surat Al-Qur'an"
          className="mt-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
        >
          {SURAH_LIST.map((s) => {
            const active = selectedNo === s.no;
            return (
              <button
                key={s.no}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedNo(s.no)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Audio & Display Controls */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          {loading ? (
            <p className="text-sm font-medium text-slate-600">Memuat surat...</p>
          ) : error ? (
            <p className="text-sm font-medium text-red-700">{error}</p>
          ) : surahData ? (
            <>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    QS. {surahData.namaLatin}{' '}
                    <span className="font-arabic text-xl font-normal text-emerald-800">
                      ({surahData.nama})
                    </span>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {surahData.arti} · <span className="tabular-nums">{surahData.jumlahAyat} ayat</span> ·{' '}
                    {surahData.tempatTurun} · Qari: Misyari Rasyid Al-Afasy
                  </p>
                </div>

                {/* Reading options */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLatin((v) => !v)}
                    className={`whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                      showLatin
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    Latin
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTranslation((v) => !v)}
                    className={`whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                      showTranslation
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    Arti
                  </button>
                  <div className="inline-flex items-center rounded-md border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => setArabicSize((s) => Math.max(20, s - 2))}
                      aria-label="Perkecil teks Arab"
                      className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="border-x border-slate-200 px-2 font-mono text-xs tabular-nums text-slate-700">
                      {arabicSize}
                    </span>
                    <button
                      type="button"
                      onClick={() => setArabicSize((s) => Math.min(44, s + 2))}
                      aria-label="Perbesar teks Arab"
                      className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {audioUrl && (
                <div className="mt-4">
                  <audio
                    ref={audioRef}
                    controls
                    preload="none"
                    src={audioUrl}
                    onError={() => setAudioError(true)}
                    onPlaying={() => setAudioError(false)}
                    className="w-full"
                  />
                  {audioError && (
                    <p className="mt-1.5 text-xs text-amber-800">
                      Audio murottal gagal dimuat. Periksa koneksi internet Anda.
                    </p>
                  )}
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Verses */}
        {surahData && !loading && !error && (
          <div className="mt-6 divide-y divide-slate-200">
            {surahData.ayat.map((item) => (
              <article key={item.nomorAyat} className="py-5 first:pt-2 last:pb-0">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold tabular-nums text-emerald-800">
                    QS. {surahData.nomor}:{item.nomorAyat}
                  </span>
                </div>
                <p
                  dir="rtl"
                  style={{ fontSize: `${arabicSize}px`, lineHeight: 2.1 }}
                  className="font-arabic text-right text-slate-900"
                >
                  {item.teksArab}
                </p>
                {showLatin && (
                  <p className="mt-3 text-sm font-medium text-emerald-900/90 leading-relaxed">
                    {item.teksLatin}
                  </p>
                )}
                {showTranslation && (
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.teksIndonesia}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
