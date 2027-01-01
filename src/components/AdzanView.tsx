import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, BellOff, RefreshCw, Volume2 } from 'lucide-react';
import { ToastKind } from '../types';

interface AdzanViewProps {
  onBack: () => void;
  onToast: (kind: ToastKind, text: string) => void;
}

const CITIES = [
  { value: 'Depok', label: 'Depok (Jawa Barat)' },
  { value: 'Jakarta', label: 'Jakarta (DKI Jakarta)' },
  { value: 'Bekasi', label: 'Bekasi (Jawa Barat)' },
  { value: 'Bogor', label: 'Bogor (Jawa Barat)' },
  { value: 'Bandung', label: 'Bandung (Jawa Barat)' },
  { value: 'Semarang', label: 'Semarang (Jawa Tengah)' },
  { value: 'Yogyakarta', label: 'Yogyakarta (DI Yogyakarta)' },
  { value: 'Surabaya', label: 'Surabaya (Jawa Timur)' },
  { value: 'Medan', label: 'Medan (Sumatera Utara)' },
  { value: 'Palembang', label: 'Palembang (Sumatera Selatan)' },
  { value: 'Padang', label: 'Padang (Sumatera Barat)' },
  { value: 'Pekanbaru', label: 'Pekanbaru (Riau)' },
  { value: 'Denpasar', label: 'Denpasar (Bali)' },
  { value: 'Balikpapan', label: 'Balikpapan (Kalimantan Timur)' },
  { value: 'Makassar', label: 'Makassar (Sulawesi Selatan)' },
];

const ADZAN_TRACKS = [
  { label: 'Adzan Makkah (Al-Haram)', url: 'https://www.islamcan.com/audio/adhan/azan1.mp3' },
  { label: 'Adzan Madinah (Al-Nabawi)', url: 'https://www.islamcan.com/audio/adhan/azan2.mp3' },
  { label: 'Adzan Subuh Merdu', url: 'https://www.islamcan.com/audio/adhan/azan3.mp3' },
];

const PRAYER_SCHEDULE_KEYS: Array<{ key: string; label: string; isFardhu: boolean }> = [
  { key: 'Imsak', label: 'Imsak', isFardhu: false },
  { key: 'Fajr', label: 'Subuh', isFardhu: true },
  { key: 'Sunrise', label: 'Syuruq', isFardhu: false },
  { key: 'Dhuhr', label: 'Dzuhur', isFardhu: true },
  { key: 'Asr', label: 'Ashar', isFardhu: true },
  { key: 'Maghrib', label: 'Maghrib', isFardhu: true },
  { key: 'Isha', label: 'Isya', isFardhu: true },
];

const FARDHU_KEYS = PRAYER_SCHEDULE_KEYS.filter((p) => p.isFardhu);

interface CachedTimings {
  timings: Record<string, string>;
  hijriDate: string;
  gregorianDate: string;
}

const CITY_STORAGE_KEY = 'ktc_adzan_city';
const ALARM_STORAGE_KEY = 'ktc_adzan_alarm';

function cleanTime(str: string | undefined): string {
  if (!str) return '';
  const match = str.match(/(\d{1,2}:\d{2})/);
  if (!match) return '';
  const [h, m] = match[1].split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.28 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.28 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.28);
      osc.stop(ctx.currentTime + i * 0.28 + 0.7);
    });
  } catch {
    // Web Audio not available or blocked
  }
}

export function AdzanView({ onBack, onToast }: AdzanViewProps) {
  const [city, setCity] = useState<string>(() => {
    try {
      return localStorage.getItem(CITY_STORAGE_KEY) || 'Depok';
    } catch {
      return 'Depok';
    }
  });
  const [alarmActive, setAlarmActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ALARM_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [selectedTrack, setSelectedTrack] = useState<string>(ADZAN_TRACKS[0].url);
  const [timingsData, setTimingsData] = useState<CachedTimings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const cacheRef = useRef<Record<string, CachedTimings>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTriggeredRef = useRef<string>('');

  const fetchTimings = useCallback(async (targetCity: string, signal?: AbortSignal) => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    const cacheKey = `${targetCity}-${yyyy}-${mm}-${dd}`;

    if (cacheRef.current[cacheKey]) {
      setTimingsData(cacheRef.current[cacheKey]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const url = `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${yyyy}?city=${encodeURIComponent(
        targetCity
      )}&country=Indonesia&method=20`;
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rawTimings = json?.data?.timings;
      if (!rawTimings) throw new Error('Data jadwal kosong.');

      const cleaned: Record<string, string> = {};
      PRAYER_SCHEDULE_KEYS.forEach((p) => {
        cleaned[p.key] = cleanTime(rawTimings[p.key]);
      });

      const hijri = json?.data?.date?.hijri;
      const hijriDate = hijri
        ? `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} H`.trim()
        : '';
      const gregorianDate = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(today);

      const parsed: CachedTimings = { timings: cleaned, hijriDate, gregorianDate };
      cacheRef.current[cacheKey] = parsed;
      setTimingsData(parsed);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(
        'Gagal memuat jadwal shalat otomatis. Pastikan perangkat terhubung ke internet lalu tekan Muat Ulang.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTimings(city, controller.signal);
    try {
      localStorage.setItem(CITY_STORAGE_KEY, city);
    } catch {
      // ignore storage errors
    }
    return () => controller.abort();
  }, [city, fetchTimings]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Compute next prayer and countdown
  let nextPrayer: { key: string; label: string; time: string } | null = null;
  let minDiff = Infinity;

  if (timingsData) {
    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    FARDHU_KEYS.forEach((p) => {
      const t = timingsData.timings[p.key];
      if (!t) return;
      const [h, m] = t.split(':').map(Number);
      const diff = h * 3600 + m * 60 - nowSec;
      if (diff >= 0 && diff < minDiff) {
        minDiff = diff;
        nextPrayer = { key: p.key, label: p.label, time: t };
      }
    });

    if (!nextPrayer && timingsData.timings.Fajr) {
      const [sh, sm] = timingsData.timings.Fajr.split(':').map(Number);
      minDiff = 86400 - nowSec + sh * 3600 + sm * 60;
      nextPrayer = { key: 'Fajr', label: 'Subuh', time: timingsData.timings.Fajr };
    }
  }

  // Trigger alarm at exact minute
  useEffect(() => {
    if (!alarmActive || !timingsData) return;
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const triggerKey = `${now.toDateString()}-${city}-${hhmm}`;

    FARDHU_KEYS.forEach((p) => {
      if (timingsData.timings[p.key] === hhmm && lastTriggeredRef.current !== triggerKey) {
        lastTriggeredRef.current = triggerKey;
        playGentleChime();
        if (audioRef.current) {
          audioRef.current.src = selectedTrack;
          audioRef.current.play().catch(() => {
            setAudioNote(
              'Audio MP3 otomatis diblokir browser. Pengingat nada lembut telah dibunyikan — silakan tekan Putar Adzan secara manual.'
            );
          });
        }
        onToast('info', `Telah masuk waktu shalat ${p.label} (${hhmm}) untuk wilayah ${city}.`);
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(`Waktu Shalat ${p.label} - ${city}`, {
              body: `Saatnya menunaikan shalat ${p.label} (${hhmm}).`,
            });
          } catch {
            // ignore notification errors in sandboxed frames
          }
        }
      }
    });
  }, [alarmActive, city, now, onToast, selectedTrack, timingsData]);

  function toggleAlarm() {
    const nextState = !alarmActive;
    setAlarmActive(nextState);
    try {
      localStorage.setItem(ALARM_STORAGE_KEY, String(nextState));
    } catch {
      // ignore
    }
    if (nextState) {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      onToast('success', 'Pengingat shalat otomatis diaktifkan selama halaman ini terbuka.');
    } else {
      onToast('info', 'Pengingat shalat otomatis dinonaktifkan.');
    }
  }

  function handlePlayAdzan() {
    setAudioNote(null);
    const el = audioRef.current;
    if (!el) return;
    if (el.src !== selectedTrack) {
      el.src = selectedTrack;
    }
    el.play().catch(() => {
      setAudioNote(
        'Audio MP3 eksternal tidak dapat diputar di browser ini (mungkin diblokir jaringan atau sumber audio). Gunakan tombol Uji Nada Pengingat sebagai alternatif.'
      );
    });
  }

  const countdown =
    Number.isFinite(minDiff) && minDiff >= 0
      ? `${String(Math.floor(minDiff / 3600)).padStart(2, '0')}:${String(
          Math.floor((minDiff % 3600) / 60)
        ).padStart(2, '0')}:${String(minDiff % 60).padStart(2, '0')}`
      : '--:--:--';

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
            <h2 className="text-xl font-bold text-emerald-900">Pengingat Adzan & MP3 Adzan</h2>
            <p className="mt-1 text-sm text-slate-600">
              Jadwal shalat harian standar Kemenag RI untuk 15 kota besar di Indonesia dengan hitung mundur otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchTimings(city)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="ktc-city-select" className="text-sm font-semibold text-slate-700">
              Kota:
            </label>
            <select
              id="ktc-city-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleAlarm}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
              alarmActive
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            {alarmActive ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            {alarmActive ? 'Pengingat Otomatis Aktif' : 'Aktifkan Pengingat Otomatis'}
          </button>
        </div>

        {/* Status Banner */}
        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/70 p-4 sm:p-5">
          {error ? (
            <p className="text-sm font-medium text-red-700">{error}</p>
          ) : loading && !timingsData ? (
            <p className="text-sm text-teal-900">Memuat jadwal shalat untuk Kota {city}...</p>
          ) : nextPrayer && timingsData ? (
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-teal-800">
                  Kota {city} · {timingsData.gregorianDate}
                  {timingsData.hijriDate ? ` · ${timingsData.hijriDate}` : ''}
                </p>
                <p className="mt-1 text-base font-bold text-teal-950">
                  Shalat berikutnya: {nextPrayer.label}{' '}
                  <span className="font-mono tabular-nums">({nextPrayer.time})</span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-teal-800">Hitung mundur</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-emerald-900">{countdown}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-600">Jadwal shalat belum tersedia.</p>
          )}
        </div>

        {/* Prayer Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {PRAYER_SCHEDULE_KEYS.map((p) => {
            const isNext = nextPrayer?.key === p.key;
            const timeVal = timingsData?.timings[p.key] || '--:--';
            return (
              <div
                key={p.key}
                className={`rounded-xl border px-3 py-3.5 text-center transition ${
                  isNext
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                    : p.isFardhu
                      ? 'border-slate-200 bg-slate-50 text-slate-900'
                      : 'border-dashed border-slate-200 bg-white text-slate-600'
                }`}
              >
                <p className={`text-xs font-medium ${isNext ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {p.label}
                </p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums">{timeVal}</p>
              </div>
            );
          })}
        </div>

        {/* Audio Box */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="ktc-adzan-mp3" className="text-sm font-semibold text-slate-700">
              Pilihan MP3 Adzan:
            </label>
            <select
              id="ktc-adzan-mp3"
              value={selectedTrack}
              onChange={(e) => {
                setSelectedTrack(e.target.value);
                setAudioNote(null);
                if (audioRef.current) {
                  audioRef.current.src = e.target.value;
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {ADZAN_TRACKS.map((t) => (
                <option key={t.url} value={t.url}>
                  {t.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handlePlayAdzan}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Volume2 className="h-4 w-4" />
              Putar Adzan
            </button>

            <button
              type="button"
              onClick={() => {
                playGentleChime();
                onToast('info', 'Nada pengingat lembut dibunyikan.');
              }}
              className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Uji Nada Pengingat
            </button>
          </div>

          <audio
            ref={audioRef}
            controls
            preload="none"
            src={selectedTrack}
            onError={() =>
              setAudioNote(
                'Sumber MP3 adzan sedang tidak dapat diakses. Anda tetap dapat menggunakan Uji Nada Pengingat untuk memastikan suara aktif.'
              )
            }
            onPlaying={() => setAudioNote(null)}
            className="mt-4 w-full"
          />

          {audioNote && (
            <p className="mt-2.5 text-xs leading-relaxed text-amber-800">{audioNote}</p>
          )}
        </div>
      </section>
    </div>
  );
}
