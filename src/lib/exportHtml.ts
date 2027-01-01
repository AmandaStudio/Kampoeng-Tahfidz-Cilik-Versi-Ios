import { AppData } from '../types';

/**
 * Generates a fully self-contained, single-file HTML version of Kampoeng Tahfidz Cilik
 * with all bug fixes, the 10 distinct green/gold/black cards, and the current appData embedded.
 */
export function buildStandaloneHtml(data: AppData): string {
  // Escape '<' to prevent any premature </script> closing inside embedded JSON
  const embeddedDataJson = JSON.stringify(data).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kampoeng Tahfidz Cilik — Portal Wali Santri &amp; Rapor Tahfidz</title>
  <meta name="description" content="Portal Informasi Pesantren, Rapor Tahfidz, Buku Penghubung Wali Santri, Jadwal Adzan, dan Surat Pilihan Al-Qur'an — Pondok Pesantren &amp; SDIT Kampoeng Tahfidz Cilik." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --emerald-950: #022c22;
      --emerald-900: #064e3b;
      --emerald-800: #065f46;
      --emerald-700: #047857;
      --emerald-600: #059669;
      --gold-300: #fcd34d;
      --gold-400: #fbbf24;
      --gold-500: #f59e0b;
      --bg: #f8fafc;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
    }
    * { box-sizing: border-box; }
    html { font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); line-height: 1.5; min-height: 100vh; display: flex; flex-direction: column; }
    .mono { font-family: 'IBM Plex Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .arabic { font-family: 'Amiri', 'Traditional Arabic', serif; direction: rtl; text-align: right; line-height: 2.1; }
    .hidden { display: none !important; }

    /* Top Bar */
    .topbar { position: sticky; top: 0; z-index: 30; background: rgba(255,255,255,0.96); border-bottom: 1px solid var(--border); backdrop-filter: blur(6px); }
    .topbar-inner { max-width: 1024px; margin: 0 auto; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .brand { background: none; border: none; padding: 0; font: inherit; font-size: 1.05rem; font-weight: 800; color: var(--emerald-900); cursor: pointer; white-space: nowrap; }
    .nav { display: flex; align-items: center; gap: 18px; }
    .nav button { background: none; border: none; padding: 4px 0; font: inherit; font-size: 0.875rem; font-weight: 500; color: var(--muted); cursor: pointer; white-space: nowrap; border-bottom: 2px solid transparent; }
    .nav button:hover { color: var(--text); }
    .nav button.active { color: var(--emerald-800); font-weight: 700; border-bottom-color: var(--emerald-700); }
    @media (max-width: 720px) { .nav { display: none; } }

    .container { max-width: 1024px; width: 100%; margin: 0 auto; padding: 24px 16px 40px; flex: 1; }

    /* Buttons */
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 16px; border-radius: 9px; font: inherit; font-size: 0.84rem; font-weight: 600; cursor: pointer; border: 1px solid transparent; transition: 0.15s; text-decoration: none; white-space: nowrap; }
    .btn-primary { background: var(--emerald-700); color: #fff; }
    .btn-primary:hover { background: var(--emerald-800); }
    .btn-gold { background: var(--gold-400); color: #0a0a0a; font-weight: 700; }
    .btn-gold:hover { background: var(--gold-300); }
    .btn-outline { background: #fff; color: #334155; border-color: #cbd5e1; }
    .btn-outline:hover { background: #f8fafc; border-color: #94a3b8; }
    .btn-danger { background: #fff; color: #b91c1c; border-color: #fecaca; }
    .btn-danger:hover { background: #fef2f2; }
    .btn-ghost-dark { background: rgba(255,255,255,0.1); color: #fff; border-color: rgba(252,211,77,0.4); }
    .btn-ghost-dark:hover { background: rgba(255,255,255,0.18); }

    /* Hero */
    .hero { border-radius: 18px; border: 1px solid rgba(245,158,11,0.35); background: linear-gradient(135deg, #0a0a0a 0%, #022c22 52%, #064e3b 100%); color: #fff; padding: 28px 24px; margin-bottom: 28px; box-shadow: 0 4px 16px rgba(2,44,34,0.16); }
    .hero-top { display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap; }
    .hero-kicker { font-size: 0.78rem; color: var(--gold-300); margin: 0 0 6px; font-weight: 600; }
    .hero h1 { margin: 0; font-size: clamp(1.5rem, 3vw, 2rem); font-weight: 800; letter-spacing: -0.02em; }
    .hero-sub { margin: 8px 0 0; font-size: 0.92rem; color: #d1fae5; max-width: 600px; }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
    .hero-logo-wrap { width: 104px; height: 104px; border-radius: 18px; border: 1px solid rgba(251,191,36,0.35); background: rgba(10,10,10,0.4); padding: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .hero-logo-wrap img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; background: rgba(255,255,255,0.95); padding: 4px; }
    .hero-status { margin-top: 20px; padding-top: 14px; border-top: 1px solid rgba(6,95,70,0.85); font-size: 0.82rem; color: #d1fae5; }

    /* Sections & Grids */
    .sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 0 14px; }
    .sec-head h2 { margin: 0; font-size: 1.1rem; font-weight: 700; color: var(--text); }
    .sec-head span { font-size: 0.78rem; color: #64748b; }
    .grid-pub { display: grid; grid-template-columns: repeat(1, 1fr); gap: 14px; margin-bottom: 28px; }
    .grid-wali { display: grid; grid-template-columns: repeat(1, 1fr); gap: 14px; margin-bottom: 24px; }
    @media (min-width: 640px) { .grid-pub, .grid-wali { grid-template-columns: repeat(2, 1fr); } }
    @media (min-width: 960px) { .grid-pub { grid-template-columns: repeat(3, 1fr); } .grid-wali { grid-template-columns: repeat(4, 1fr); } }

    /* 10 Unique Green / Gold / Black Cards */
    .mcard { display: flex; flex-direction: column; align-items: flex-start; text-align: left; border-radius: 14px; padding: 20px; cursor: pointer; border: 1px solid transparent; transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s; font: inherit; box-shadow: 0 2px 8px rgba(15,23,42,0.06); }
    .mcard:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15,23,42,0.12); }
    .mcard-top { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .mcard-icon { width: 40px; height: 40px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.15rem; }
    .mcard-meta { font-size: 0.74rem; font-weight: 600; }
    .mcard h3 { margin: 14px 0 4px; font-size: 1rem; font-weight: 700; }
    .mcard p { margin: 0; font-size: 0.84rem; line-height: 1.45; }

    .c-ppdb { background: linear-gradient(135deg, #fcd34d, #fbbf24 55%, #eab308); border-color: #f59e0b; color: #0a0a0a; }
    .c-ppdb .mcard-icon { background: #0a0a0a; color: #fcd34d; }
    .c-ppdb .mcard-meta { color: rgba(10,10,10,0.8); }
    .c-ppdb p { color: rgba(23,23,23,0.86); }

    .c-prestasi { background: linear-gradient(135deg, #0a0a0a, #171717 55%, #1c1917); border-color: rgba(245,158,11,0.45); color: #fff; }
    .c-prestasi .mcard-icon { background: rgba(251,191,36,0.2); color: #fcd34d; }
    .c-prestasi .mcard-meta { color: #fcd34d; }
    .c-prestasi p { color: #d6d3d1; }

    .c-program { background: linear-gradient(135deg, #059669, #047857 55%, #064e3b); border-color: #047857; color: #fff; }
    .c-program .mcard-icon { background: rgba(255,255,255,0.16); color: #fde68a; }
    .c-program .mcard-meta { color: #fde68a; }
    .c-program p { color: #d1fae5; }

    .c-profil { background: linear-gradient(135deg, #022c22, #171717 55%, #064e3b); border-color: #065f46; color: #fff; }
    .c-profil .mcard-icon { background: rgba(251,191,36,0.2); color: #fcd34d; }
    .c-profil .mcard-meta { color: #fcd34d; }
    .c-profil p { color: rgba(209,250,229,0.88); }

    .c-adzan { background: linear-gradient(135deg, #134e4a, #115e59 55%, #022c22); border-color: #115e59; color: #fff; }
    .c-adzan .mcard-icon { background: rgba(10,10,10,0.4); color: #fcd34d; }
    .c-adzan .mcard-meta { color: #fde68a; }
    .c-adzan p { color: #ccfbf1; }

    .c-surah { background: linear-gradient(135deg, #78350f, #1c1917 55%, #0a0a0a); border-color: rgba(180,83,9,0.7); color: #fff; }
    .c-surah .mcard-icon { background: rgba(251,191,36,0.2); color: #fcd34d; }
    .c-surah .mcard-meta { color: #fcd34d; }
    .c-surah p { color: rgba(254,243,199,0.88); }

    .c-rapor { background: linear-gradient(135deg, #047857, #064e3b 55%, #0a0a0a); border-color: #047857; color: #fff; }
    .c-rapor .mcard-icon { background: #fbbf24; color: #0a0a0a; }
    .c-rapor .mcard-meta { color: #fde68a; }
    .c-rapor p { color: rgba(209,250,229,0.9); }

    .c-absensi { background: linear-gradient(135deg, #fef3c7, #fde68a 60%, #fef9c3); border-color: #fbbf24; color: #0a0a0a; }
    .c-absensi .mcard-icon { background: #064e3b; color: #fde68a; }
    .c-absensi .mcard-meta { color: #262626; }
    .c-absensi p { color: #262626; }

    .c-infaq { background: linear-gradient(135deg, #ecfdf5, #d1fae5 60%, #ccfbf1); border-color: #6ee7b7; color: #022c22; }
    .c-infaq .mcard-icon { background: #0a0a0a; color: #fcd34d; }
    .c-infaq .mcard-meta { color: #064e3b; }
    .c-infaq p { color: rgba(6,78,59,0.85); }

    .c-penghubung { background: linear-gradient(135deg, #171717, #022c22 55%, #0c0a09); border-color: rgba(245,158,11,0.4); color: #fff; }
    .c-penghubung .mcard-icon { background: #059669; color: #fff; }
    .c-penghubung .mcard-meta { color: #fcd34d; }
    .c-penghubung p { color: #d6d3d1; }

    .util-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; border-top: 1px solid var(--border); padding-top: 20px; }
    .util-bar p { margin: 0; font-size: 0.84rem; color: #64748b; }

    /* Panel & Forms */
    .panel { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 24px; }
    .panel h2 { margin: 0; font-size: 1.25rem; color: var(--emerald-900); }
    .panel-lead { margin: 4px 0 18px; font-size: 0.88rem; color: var(--muted); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .field { margin-bottom: 12px; }
    .field label { display: block; font-size: 0.8rem; font-weight: 600; color: #334155; margin-bottom: 4px; }
    .field input, .field select, .field textarea { width: 100%; padding: 9px 12px; border-radius: 8px; border: 1px solid #cbd5e1; font: inherit; font-size: 0.88rem; background: #fff; color: var(--text); }
    .field input:focus, .field select:focus, .field textarea:focus { outline: none; border-color: var(--emerald-700); box-shadow: 0 0 0 2px rgba(4,120,87,0.16); }
    .sub-box { background: #f8fafc; border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .sub-box h3 { margin: 0 0 12px; font-size: 0.96rem; color: var(--text); }

    /* Segmented Tabs */
    .tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 5px; background: #f1f5f9; border: 1px solid var(--border); border-radius: 12px; margin-bottom: 18px; }
    .tabs button { flex: 1 1 auto; background: transparent; border: none; padding: 8px 14px; border-radius: 8px; font: inherit; font-size: 0.82rem; font-weight: 600; color: #475569; cursor: pointer; white-space: nowrap; }
    .tabs button.active { background: #fff; color: var(--emerald-800); box-shadow: 0 1px 3px rgba(0,0,0,0.08); }

    /* Santri Hero & Rapor */
    .santri-hero { display: flex; align-items: center; gap: 16px; padding: 16px; border-radius: 14px; border: 1px solid #a7f3d0; background: linear-gradient(90deg, #ecfdf5, #f0fdfa); margin-bottom: 16px; flex-wrap: wrap; }
    .avatar { width: 68px; height: 68px; border-radius: 50%; object-fit: cover; border: 2px solid var(--emerald-700); background: #fff; flex-shrink: 0; }
    .rapor-box { border: 2px solid #115e59; border-radius: 12px; padding: 24px; background: #fff; }
    .rapor-kop { display: flex; align-items: center; justify-content: center; gap: 16px; border-bottom: 4px double #115e59; padding-bottom: 14px; margin-bottom: 18px; text-align: center; flex-wrap: wrap; }
    .rapor-kop img { width: 70px; height: 70px; object-fit: contain; }
    .rapor-kop h3 { margin: 2px 0; color: #134e4a; font-size: 1.2rem; }
    .rapor-kop p { margin: 2px 0; font-size: 0.78rem; color: #475569; }
    .rapor-id-wrap { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
    .rapor-id-grid { flex: 1; min-width: 240px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 6px 18px; font-size: 0.86rem; }
    .pas-foto { width: 78px; height: 96px; object-fit: cover; border-radius: 6px; border: 1.5px solid #115e59; background: #f8fafc; }
    .tbl-wrap { overflow-x: auto; margin-bottom: 18px; }
    table.rapor { width: 100%; min-width: 580px; border-collapse: collapse; font-size: 0.84rem; }
    table.rapor th, table.rapor td { border: 1px solid #94a3b8; padding: 7px 9px; text-align: left; }
    table.rapor th { background: #f0fdfa; color: #134e4a; text-align: center; }
    table.rapor tfoot td { background: #f8fafc; font-weight: 700; }
    .tc { text-align: center !important; }
    .saran-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; font-size: 0.88rem; font-style: italic; margin-bottom: 12px; }
    .ttd-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: center; margin-top: 26px; font-size: 0.82rem; }
    @media (max-width: 600px) { .ttd-grid { grid-template-columns: 1fr; } }
    .ttd-space { height: 52px; }

    /* Prayer Grid */
    .prayer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin: 16px 0; }
    .prayer-box { border: 1px solid var(--border); background: #f8fafc; border-radius: 12px; padding: 12px 8px; text-align: center; }
    .prayer-box.next { background: var(--emerald-700); border-color: var(--emerald-700); color: #fff; }
    .prayer-box .pname { font-size: 0.76rem; opacity: 0.85; }
    .prayer-box .ptime { font-size: 1.15rem; font-weight: 700; margin-top: 4px; }

    /* List Items */
    .list-card { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: #fff; }
    .list-row { padding: 14px 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .list-row:last-child { border-bottom: none; }

    /* Toast */
    .toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 60; max-width: 440px; width: calc(100% - 32px); padding: 12px 16px; border-radius: 12px; color: #fff; font-size: 0.86rem; font-weight: 500; box-shadow: 0 10px 24px rgba(0,0,0,0.2); display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .toast.success { background: #064e3b; }
    .toast.error { background: #991b1b; }
    .toast.info { background: #0f172a; }
    .toast button { background: none; border: none; color: #fff; cursor: pointer; font-weight: 700; font-size: 1rem; }

    /* Ramadhan Photos & Calendar */
    .ram-fotos { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 12px; }
    @media (min-width: 640px) { .ram-fotos { grid-template-columns: repeat(4, 1fr); } }
    .ram-slot { border: 1px dashed #cbd5e1; border-radius: 10px; background: #f8fafc; overflow: hidden; display: flex; flex-direction: column; }
    .ram-slot.filled { border-style: solid; border-color: #cbd5e1; background: #fff; }
    .ram-slot-img { position: relative; aspect-ratio: 4/3; display: flex; align-items: center; justify-content: center; background: #f1f5f9; color: #94a3b8; font-size: 0.76rem; overflow: hidden; }
    .ram-slot-img img { width: 100%; height: 100%; object-fit: cover; display: block; cursor: pointer; }
    .ram-slot-del { position: absolute; top: 6px; right: 6px; background: rgba(10,10,10,0.75); color: #fff; border: none; border-radius: 99px; width: 22px; height: 22px; cursor: pointer; font-weight: 700; font-size: 0.85rem; line-height: 1; }
    .ram-slot-btn { text-align: center; padding: 6px; font-size: 0.74rem; font-weight: 600; color: #065f46; background: #fff; border-top: 1px solid #e2e8f0; cursor: pointer; }
    .ram-cal { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0; }
    @media (min-width: 640px) { .ram-cal { grid-template-columns: repeat(5, 1fr); } }
    @media (min-width: 820px) { .ram-cal { grid-template-columns: repeat(6, 1fr); } }
    .ram-day { min-height: 70px; padding: 8px; border-radius: 10px; border: 1px solid var(--border); background: #f8fafc; text-align: left; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; font: inherit; color: #334155; }
    .ram-day.has { background: #064e3b; border-color: #047857; color: #fff; }
    .ram-day.sel { background: #fcd34d; border-color: #f59e0b; color: #0a0a0a; box-shadow: 0 0 0 2px rgba(251,191,36,0.45); }
    .ram-day-top { display: flex; justify-content: space-between; width: 100%; align-items: baseline; }
    .ram-day-lbl { font-size: 0.68rem; margin-top: 4px; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .lightbox { position: fixed; inset: 0; background: rgba(10,10,10,0.85); z-index: 80; display: flex; align-items: center; justify-content: center; padding: 16px; }
    .lightbox-inner { background: #171717; border-radius: 14px; padding: 12px; max-width: 680px; width: 100%; text-align: center; }
    .lightbox-inner img { max-height: 75vh; max-width: 100%; border-radius: 8px; }
    .video-wrap { aspect-ratio: 16/9; width: 100%; border-radius: 12px; overflow: hidden; border: 1px solid var(--border); background: #0a0a0a; margin-top: 8px; }
    .video-wrap iframe, .video-wrap video { width: 100%; height: 100%; border: 0; display: block; }
    .video-empty { border: 1px dashed #cbd5e1; background: #f8fafc; border-radius: 12px; padding: 24px 12px; text-align: center; color: #94a3b8; font-size: 0.78rem; margin-top: 8px; }
    .ustadz-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-top: 14px; }
    .ustadz-card { display: flex; gap: 14px; align-items: flex-start; border: 1px solid var(--border); background: #f8fafc; border-radius: 12px; padding: 14px; }
    .ustadz-foto { width: 76px; height: 76px; border-radius: 12px; object-fit: cover; border: 1px solid rgba(245,158,11,0.5); background: #fff; flex-shrink: 0; }

    /* Footer */
    footer { border-top: 1px solid var(--border); background: #fff; text-align: center; padding: 16px; font-size: 0.78rem; color: #64748b; }

    /* Print */
    @media print {
      @page { size: A4 portrait; margin: 12mm; }
      body { background: #fff !important; }
      .no-print { display: none !important; }
      .container { max-width: 100%; margin: 0; padding: 0; }
      .panel, .rapor-box { border: none !important; padding: 0 !important; box-shadow: none !important; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; }
      thead { display: table-header-group; }
      .avoid-break { page-break-inside: avoid; }
    }
  </style>
</head>
<body>

<header class="topbar no-print">
  <div class="topbar-inner">
    <button class="brand" onclick="navigate('beranda')">Kampoeng Tahfidz Cilik</button>
    <nav class="nav" id="mainNav">
      <button data-nav="beranda" onclick="navigate('beranda')">Beranda</button>
      <button data-nav="program" onclick="navigate('program')">Ramadhan</button>
      <button data-nav="adzan" onclick="navigate('adzan')">Adzan</button>
      <button data-nav="surah" onclick="navigate('surah')">Surat</button>
      <button data-nav="ppdb" onclick="navigate('ppdb')">PPDB</button>
    </nav>
    <div id="headerAuthBtn"></div>
  </div>
</header>

<main class="container" id="appRoot"></main>

<footer class="no-print">
  Aplikasi ini dikembangkan oleh <strong>AmandaStudio Bekasi</strong> · Pondok Pesantren &amp; SDIT Kampoeng Tahfidz Cilik
</footer>

<div id="toastRoot"></div>

<script>
(function () {
  var STORAGE_KEY = 'ktc_portal_data_v2';
  var EMBEDDED_DATA = ${embeddedDataJson};
  var KELAS_OPTIONS = [
    'Pra-Tahfidz (PAUD/TK)',
    'SDIT Kelas 1',
    'SDIT Kelas 2',
    'SDIT Kelas 3',
    'SDIT Kelas 4 - 6',
    'Halaqah Tahfidz Sore'
  ];

  var DEFAULT_AVATAR = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ecfdf5"/><circle cx="60" cy="46" r="22" fill="#047857"/><path d="M22 108c2-24 20-38 38-38s36 14 38 38" fill="#047857"/></svg>'
  );
  var DEFAULT_LOGO = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#065f46" stroke="#d97706" stroke-width="6"/><text x="60" y="56" font-size="26" font-family="Georgia,serif" font-weight="700" fill="#fef3c7" text-anchor="middle">KTC</text><text x="60" y="76" font-size="9" font-family="Arial,sans-serif" font-weight="600" letter-spacing="1.5" fill="#d1fae5" text-anchor="middle">CINERE</text></svg>'
  );

  var CITIES = [
    ['Depok','Depok (Jawa Barat)'],['Jakarta','Jakarta (DKI Jakarta)'],['Bekasi','Bekasi (Jawa Barat)'],
    ['Bogor','Bogor (Jawa Barat)'],['Bandung','Bandung (Jawa Barat)'],['Semarang','Semarang (Jawa Tengah)'],
    ['Yogyakarta','Yogyakarta (DI Yogyakarta)'],['Surabaya','Surabaya (Jawa Timur)'],['Medan','Medan (Sumatera Utara)'],
    ['Palembang','Palembang (Sumatera Selatan)'],['Padang','Padang (Sumatera Barat)'],['Pekanbaru','Pekanbaru (Riau)'],
    ['Denpasar','Denpasar (Bali)'],['Balikpapan','Balikpapan (Kalimantan Timur)'],['Makassar','Makassar (Sulawesi Selatan)']
  ];
  var ADZAN_TRACKS = [
    ['Adzan Makkah (Al-Haram)','https://www.islamcan.com/audio/adhan/azan1.mp3'],
    ['Adzan Madinah (Al-Nabawi)','https://www.islamcan.com/audio/adhan/azan2.mp3'],
    ['Adzan Subuh Merdu','https://www.islamcan.com/audio/adhan/azan3.mp3']
  ];
  var SURAH_LIST = [
    [56,"Al-Waqi'ah (56)"],[36,'Yaasiin (36)'],[55,'Ar-Rahman (55)'],
    [18,'Al-Kahfi (18)'],[67,'Al-Mulk (67)'],[1,'Al-Fatihah (1)']
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function todayId() {
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  }
  function predikat(n) {
    n = Number(n);
    if (n >= 90) return 'Mumtaz';
    if (n >= 80) return 'Jayyid Jiddan';
    if (n >= 70) return 'Jayyid';
    return 'Maqbul';
  }
  function catatanTahsin(aspek, n, custom) {
    if (custom && custom.trim()) return custom.trim();
    n = Number(n);
    if (aspek === 'makhraj') return n >= 90 ? 'Pengucapan huruf hijaiyah sangat jelas dan tepat.' : n >= 80 ? 'Pengucapan huruf hijaiyah jelas, pertahankan.' : n >= 70 ? 'Cukup tepat, perlu latihan huruf-huruf mirip.' : 'Perlu bimbingan intensif pelafalan makhraj.';
    if (aspek === 'shifat') return n >= 90 ? 'Sifat huruf tebal, tipis, dan hams sangat konsisten.' : n >= 80 ? 'Konsisten pada sebagian besar huruf tebal/tipis.' : n >= 70 ? 'Perlu latihan konsistensi qalqalah & tafkhim.' : 'Perlu pembiasaan ulang sifat-sifat dasar huruf.';
    if (aspek === 'tajwid') return n >= 90 ? 'Penguasaan ghunnah, idgham, dan mad sangat baik.' : n >= 80 ? 'Pemahaman ghunnah & panjang-pendek baik.' : n >= 70 ? 'Perlu lebih teliti pada hukum mad & nun mati.' : 'Perlu pendampingan ulang hukum dasar tajwid.';
    return n >= 90 ? 'Tempo tartil sangat stabil, tenang, dan fasih.' : n >= 80 ? 'Tempo bacaan stabil dan tidak tergesa-gesa.' : n >= 70 ? 'Cukup lancar, terus latih kelancaran sambung ayat.' : 'Perlu latihan membaca perlahan dengan talaqqi.';
  }
  function clamp(v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 0; }
  function uid(p) { return p + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6); }

  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(EMBEDDED_DATA));
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.santri) return JSON.parse(JSON.stringify(EMBEDDED_DATA));
      parsed.ppdbList = Array.isArray(parsed.ppdbList) ? parsed.ppdbList : [];
      parsed.ramadhanActivities = Array.isArray(parsed.ramadhanActivities) ? parsed.ramadhanActivities : [];
      parsed.ramadhanCalendar = parsed.ramadhanCalendar && typeof parsed.ramadhanCalendar === 'object' ? parsed.ramadhanCalendar : {};
      parsed.ramadhanStartDate = typeof parsed.ramadhanStartDate === 'string' ? parsed.ramadhanStartDate : '2027-02-08';
      parsed.beritaList = Array.isArray(parsed.beritaList) ? parsed.beritaList : [];
      parsed.ustadzList = Array.isArray(parsed.ustadzList) ? parsed.ustadzList : [];
      parsed.settings = parsed.settings || EMBEDDED_DATA.settings;
      return parsed;
    } catch (e) {
      return JSON.parse(JSON.stringify(EMBEDDED_DATA));
    }
  }
  function ramGregLabel(startIso, day, full) {
    var p = String(startIso || '2027-02-08').split('-').map(Number);
    if (p.length !== 3 || p.some(isNaN)) return '';
    var dt = new Date(p[0], p[1] - 1, p[2] + (day - 1));
    return new Intl.DateTimeFormat('id-ID', full ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' }).format(dt);
  }
  function parseVideo(raw) {
    if (!raw) return null;
    var s = String(raw).trim();
    if (!s) return null;
    if (s.indexOf('data:video/') === 0) return { kind: 'file', src: s };
    var u;
    try { u = new URL(s); } catch (e) { return null; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    var h = u.hostname.replace(/^www\\./, '').toLowerCase();
    if (h === 'youtube.com' || h === 'm.youtube.com') {
      var v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) return { kind: 'embed', src: 'https://www.youtube-nocookie.com/embed/' + v };
      var sm = u.pathname.match(/^\\/shorts\\/([a-zA-Z0-9_-]{6,20})/);
      if (sm) return { kind: 'embed', src: 'https://www.youtube-nocookie.com/embed/' + sm[1] };
      var em = u.pathname.match(/^\\/embed\\/([a-zA-Z0-9_-]{6,20})/);
      if (em) return { kind: 'embed', src: 'https://www.youtube-nocookie.com/embed/' + em[1] };
    }
    if (h === 'youtu.be') {
      var id = u.pathname.replace(/^\\//, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) return { kind: 'embed', src: 'https://www.youtube-nocookie.com/embed/' + id };
    }
    if (h === 'vimeo.com') {
      var vid = u.pathname.replace(/^\\//, '').split('/')[0];
      if (vid && /^\\d+$/.test(vid)) return { kind: 'embed', src: 'https://player.vimeo.com/video/' + vid };
    }
    if (h === 'drive.google.com') {
      var dm = u.pathname.match(/\\/file\\/d\\/([a-zA-Z0-9_-]+)/);
      if (dm) return { kind: 'embed', src: 'https://drive.google.com/file/d/' + dm[1] + '/preview' };
    }
    if (/\\.(mp4|webm|ogg|mov)(\\?.*)?$/i.test(u.pathname)) return { kind: 'file', src: s };
    return { kind: 'link', src: s };
  }
  function saveData(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      appData = next;
      return true;
    } catch (e) {
      showToast('error', 'Penyimpanan browser penuh. Gunakan foto lebih kecil.');
      return false;
    }
  }

  var appData = loadData();
  var state = {
    page: 'beranda',
    currentNis: null,
    laporanTab: 'rapor',
    adminAuth: false,
    adminTab: 'akun',
    selectedNis: Object.keys(appData.santri)[0] || '',
    editingNis: null,
    editingHafalanId: null,
    katHarian: 'absensi',
    ramTab: 'kegiatan',
    ramDay: 1,
    ramEditId: null,
    profilTab: 'kontak',
    beritaEditId: null,
    ustadzEditId: null,
    ustadzDraftFoto: null,
    lightbox: null,
    ppdbResult: null,
    city: 'Depok',
    alarm: false,
    adzanTrack: ADZAN_TRACKS[0][1],
    timings: null,
    timingsMeta: '',
    adzanErr: '',
    adzanNote: '',
    surahNo: 56,
    surahCache: {},
    surahData: null,
    surahLoading: false,
    surahErr: '',
    showLatin: true,
    showArti: true,
    arabicSize: 28,
    toast: null,
    toastTimer: null
  };

  function showToast(kind, text) {
    clearTimeout(state.toastTimer);
    var root = document.getElementById('toastRoot');
    root.innerHTML = '<div class="toast ' + kind + '"><span>' + esc(text) + '</span><button id="closeToastBtn" aria-label="Tutup">×</button></div>';
    document.getElementById('closeToastBtn').onclick = function () { root.innerHTML = ''; };
    state.toastTimer = setTimeout(function () { root.innerHTML = ''; }, 4000);
  }

  function playChime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      [523.25, 659.25, 783.99].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f;
        g.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.28);
        g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.28 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.28 + 0.6);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.28); o.stop(ctx.currentTime + i * 0.28 + 0.65);
      });
    } catch (e) {}
  }

  function kompres(file, maxW, cb) {
    if (!file || !file.type.startsWith('image/')) return showToast('error', 'File harus berupa gambar.');
    var r = new FileReader();
    r.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'), w = img.width, h = img.height;
        if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
        c.width = w; c.height = h;
        var ctx = c.getContext('2d');
        var tr = file.type === 'image/png' || file.type === 'image/webp';
        if (!tr) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
        ctx.drawImage(img, 0, 0, w, h);
        cb(c.toDataURL(tr ? 'image/webp' : 'image/jpeg', 0.8));
      };
      img.src = e.target.result;
    };
    r.readAsDataURL(file);
  }

  window.navigate = function (page) {
    state.page = page;
    render();
    window.scrollTo(0, 0);
    if (page === 'adzan' && !state.timings) loadAdzan(state.city);
    if (page === 'surah' && !state.surahData) loadSurah(state.surahNo);
  };
  window.openWali = function (tab) {
    if (!state.currentNis || !appData.santri[state.currentNis]) {
      showToast('info', 'Silakan login menggunakan NIS terlebih dahulu.');
      state.laporanTab = tab;
      navigate('loginWali');
      return;
    }
    state.laporanTab = tab;
    navigate('laporanSantri');
  };
  window.logoutWali = function () {
    state.currentNis = null;
    showToast('info', 'Anda telah keluar dari akun wali santri.');
    navigate('beranda');
  };
  window.downloadCurrentHtml = function () {
    var html = '<!DOCTYPE html>\\n' + document.documentElement.outerHTML;
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kampoeng-tahfidz-cilik.html';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    showToast('success', 'File HTML berhasil diunduh.');
  };

  function updateHeader() {
    document.querySelectorAll('#mainNav button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === state.page);
    });
    var auth = document.getElementById('headerAuthBtn');
    if (state.currentNis && appData.santri[state.currentNis]) {
      auth.innerHTML = '<button class="btn btn-danger" onclick="logoutWali()">Keluar</button>';
    } else {
      auth.innerHTML = '<button class="btn btn-primary" onclick="navigate(\\'loginWali\\')">Login Wali</button>';
    }
  }

  function renderBeranda() {
    var s = state.currentNis ? appData.santri[state.currentNis] : null;
    var logo = appData.logoYayasan || DEFAULT_LOGO;
    var lockText = s ? '🔓 Terbuka' : '🔒 Login NIS';
    return '' +
      '<section class="hero">' +
        '<div class="hero-top">' +
          '<div>' +
            '<p class="hero-kicker">Pondok Pesantren &amp; SDIT Kampoeng Tahfidz Cilik · NPSN ' + esc(appData.settings.npsn) + '</p>' +
            '<h1>Kampoeng Tahfidz Cilik</h1>' +
            '<p class="hero-sub">Portal informasi pesantren, laporan perkembangan hafalan Al-Qur’an, serta buku penghubung resmi antara pembimbing dan wali santri.</p>' +
            '<div class="hero-actions">' +
              (s
                ? '<button class="btn btn-gold" onclick="openWali(\\'rapor\\')">Buka Rapor Ananda</button><button class="btn btn-ghost-dark" onclick="logoutWali()">Keluar</button>'
                : '<button class="btn btn-gold" onclick="navigate(\\'loginWali\\')">Login Wali Santri</button><button class="btn btn-ghost-dark" onclick="navigate(\\'ppdb\\')">Daftar PPDB</button>') +
            '</div>' +
          '</div>' +
          '<div class="hero-logo-wrap"><img src="' + logo + '" alt="Logo Kampoeng Tahfidz Cilik" /></div>' +
        '</div>' +
        '<div class="hero-status">' +
          (s ? 'Masuk sebagai wali dari <strong style="color:#fde68a">' + esc(s.nama) + '</strong> · <span class="mono">NIS ' + esc(s.nis) + '</span> · ' + esc(s.kelas)
             : 'Mode Pengunjung Umum · Masuk dengan Nomor Induk Santri (NIS) untuk membuka rapor dan catatan pribadi ananda.') +
        '</div>' +
      '</section>' +
      '<div class="sec-head"><h2>Layanan Umum &amp; Ibadah</h2><span>Terbuka untuk umum</span></div>' +
      '<div class="grid-pub">' +
        '<button class="mcard c-ppdb" onclick="navigate(\\'ppdb\\')"><div class="mcard-top"><span class="mcard-icon">📝</span><span class="mcard-meta">PPDB Dibuka</span></div><h3>Daftar Santri Baru</h3><p>Formulir pendaftaran online PPDB terhubung ke WhatsApp admin.</p></button>' +
        '<button class="mcard c-prestasi" onclick="navigate(\\'prestasi\\')"><div class="mcard-top"><span class="mcard-icon">🏆</span><span class="mcard-meta">Khusus Guru</span></div><h3>Informasi &amp; Berita</h3><p>Kegiatan pesantren lengkap 4 foto &amp; 1 slot video (diisi guru).</p></button>' +
        '<button class="mcard c-program" onclick="navigate(\\'program\\')"><div class="mcard-top"><span class="mcard-icon">📅</span><span class="mcard-meta">Ramadhan 1448 H</span></div><h3>Jadwal Kegiatan Ramadhan 2027</h3><p>Daftar kegiatan, 4 foto dokumentasi, dan kalender bulan Ramadhan.</p></button>' +
        '<button class="mcard c-profil" onclick="navigate(\\'profil\\')"><div class="mcard-top"><span class="mcard-icon">🕌</span><span class="mcard-meta">Depok · Cinere</span></div><h3>Profil &amp; Kontak</h3><p>Unit lembaga, profil ustadz/ustadzah, dan kontak pengurus/pendaftaran.</p></button>' +
        '<button class="mcard c-adzan" onclick="navigate(\\'adzan\\')"><div class="mcard-top"><span class="mcard-icon">⏰</span><span class="mcard-meta">15 Kota · Kemenag RI</span></div><h3>Pengingat &amp; MP3 Adzan</h3><p>Jadwal shalat kota besar di Indonesia, hitung mundur, dan audio.</p></button>' +
        '<button class="mcard c-surah" onclick="navigate(\\'surah\\')"><div class="mcard-top"><span class="mcard-icon">📖</span><span class="mcard-meta">Teks Arab &amp; Arti</span></div><h3>Surat Pilihan Al-Qur’an</h3><p>Al-Waqi’ah, Yaasiin, Ar-Rahman, dan Al-Kahfi lengkap audio.</p></button>' +
      '</div>' +
      '<div class="sec-head"><h2>Portal Pribadi Wali Santri</h2><span>' + (s ? 'Akses terbuka' : 'Memerlukan login NIS') + '</span></div>' +
      '<div class="grid-wali">' +
        '<button class="mcard c-rapor" onclick="openWali(\\'rapor\\')"><div class="mcard-top"><span class="mcard-icon">📘</span><span class="mcard-meta">' + lockText + '</span></div><h3>Rapor Tahfidz</h3><p>Capaian hafalan, tahsin, kehadiran, dan saran pembimbing.</p></button>' +
        '<button class="mcard c-absensi" onclick="openWali(\\'absensi\\')"><div class="mcard-top"><span class="mcard-icon">✅</span><span class="mcard-meta">' + lockText + '</span></div><h3>Absensi &amp; Adab</h3><p>Kehadiran dan jurnal pembiasaan ibadah harian ananda.</p></button>' +
        '<button class="mcard c-infaq" onclick="openWali(\\'infaq\\')"><div class="mcard-top"><span class="mcard-icon">💳</span><span class="mcard-meta">' + lockText + '</span></div><h3>Status Infaq</h3><p>Riwayat administrasi infaq pendidikan bulanan santri.</p></button>' +
        '<button class="mcard c-penghubung" onclick="openWali(\\'penghubung\\')"><div class="mcard-top"><span class="mcard-icon">💬</span><span class="mcard-meta">' + lockText + '</span></div><h3>Buku Penghubung</h3><p>Pesan dan arahan khusus dari ustadz/ustadzah pembimbing.</p></button>' +
      '</div>' +
      '<div class="util-bar">' +
        '<p>Pengelolaan akun NIS, input rapor, dan foto resmi dilakukan oleh Ustadz/Ustadzah.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-outline" onclick="downloadCurrentHtml()">⬇ Download HTML</button>' +
          '<button class="btn btn-outline" onclick="navigate(\\'adminPanel\\')">⚙ Panel Admin Ustadz</button>' +
        '</div>' +
      '</div>';
  }

  function backBtn() {
    return '<button class="btn btn-outline no-print" style="margin-bottom:16px" onclick="navigate(\\'beranda\\')">← Beranda</button>';
  }

  function renderPpdb() {
    var body = state.ppdbResult
      ? '<div class="sub-box" style="background:#ecfdf5;border-color:#a7f3d0">' +
          '<h3>Formulir Siap Dikirim ke WhatsApp Admin</h3>' +
          '<pre style="white-space:pre-wrap;background:#fff;border:1px solid #a7f3d0;padding:12px;border-radius:8px;font-family:inherit;font-size:0.86rem">' + esc(state.ppdbResult.msg) + '</pre>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
            '<a class="btn btn-primary" href="https://wa.me/6285710465244?text=' + encodeURIComponent(state.ppdbResult.msg) + '" target="_blank" rel="noopener noreferrer">1. Ustadz Sulhan, S.Pd.I (0857-1046-5244) ↗</a>' +
            '<a class="btn btn-primary" href="https://wa.me/6282122933503?text=' + encodeURIComponent(state.ppdbResult.msg) + '" target="_blank" rel="noopener noreferrer">2. Ibu Dwy (0821-2293-3503) ↗</a>' +
            '<button class="btn btn-outline" onclick="navigator.clipboard&&navigator.clipboard.writeText(decodeURIComponent(\\'' + encodeURIComponent(state.ppdbResult.msg) + '\\'));showToast(\\'success\\',\\'Pesan disalin.\\')">Salin Pesan</button>' +
            '<button class="btn btn-outline" onclick="ppdbReset()">Daftar Lagi</button>' +
          '</div>' +
        '</div>'
      : '<form onsubmit="submitPpdb(event)">' +
          '<div class="form-grid">' +
            '<div class="field"><label>Nama Lengkap Calon Santri *</label><input id="pNama" required placeholder="Contoh: Zaidan Al-Farizi" /></div>' +
            '<div class="field"><label>Usia Anak (Tahun)</label><input id="pUsia" type="number" min="3" max="18" placeholder="Contoh: 7" /></div>' +
            '<div class="field"><label>Jenjang / Program</label><select id="pJenjang">' +
              '<option>SDIT Reguler</option>' +
              '<option>SDIT Boarding School</option>' +
              '<option>SLTP Boarding School</option>' +
              '<option>Takhassus Tahfidz</option>' +
            '</select></div>' +
            '<div class="field"><label>Nama Orang Tua / Wali *</label><input id="pWali" required placeholder="Nama orang tua/wali" /></div>' +
            '<div class="field"><label>No. WhatsApp Wali</label><input id="pTelp" type="tel" placeholder="0812-3456-7890" /></div>' +
            '<div class="field"><label>Alamat Domisili (Opsional)</label><input id="pAlamat" placeholder="Kelurahan / Kecamatan" /></div>' +
          '</div>' +
          '<div class="field"><label>Catatan Tambahan (Opsional)</label><textarea id="pCat" rows="2"></textarea></div>' +
          '<button type="submit" class="btn btn-primary">Siapkan &amp; Kirim Pendaftaran ke WhatsApp</button>' +
        '</form>';
    return backBtn() + '<section class="panel"><h2>Formulir Pendaftaran Online (PPDB)</h2><p class="panel-lead">Pendaftaran resmi dikirim ke WhatsApp pengurus &amp; pendaftaran: 1. Ustadz Sulhan, S.Pd.I (0857-1046-5244) atau 2. Ibu Dwy (0821-2293-3503).</p>' + body + '</section>';
  }
  window.submitPpdb = function (e) {
    e.preventDefault();
    var nama = document.getElementById('pNama').value.trim();
    var usia = document.getElementById('pUsia').value.trim();
    var jenjang = document.getElementById('pJenjang').value;
    var wali = document.getElementById('pWali').value.trim();
    var telepon = document.getElementById('pTelp').value.trim();
    var alamat = document.getElementById('pAlamat').value.trim();
    var catatan = document.getElementById('pCat').value.trim();
    if (!nama || !wali) return showToast('error', 'Nama santri dan nama wali wajib diisi.');
    var entry = { id: uid('ppdb'), nama: nama, usia: usia, jenjang: jenjang, wali: wali, telepon: telepon, alamat: alamat, catatan: catatan, tanggal: todayId() };
    var next = JSON.parse(JSON.stringify(appData));
    next.ppdbList.unshift(entry);
    saveData(next);
    var msg = "Assalamu'alaikum Admin Kampoeng Tahfidz Cilik, saya ingin mendaftarkan santri baru:\\n- Nama: " + nama + "\\n- Usia: " + (usia ? usia + ' Tahun' : '-') + "\\n- Jenjang: " + jenjang + "\\n- Wali: " + wali + "\\n- WA Wali: " + (telepon || '-') + (alamat ? '\\n- Alamat: ' + alamat : '') + (catatan ? '\\n- Catatan: ' + catatan : '');
    state.ppdbResult = { msg: msg };
    showToast('success', 'Data pendaftaran tersimpan.');
    render();
  };
  window.ppdbReset = function () { state.ppdbResult = null; render(); };

  function renderPrestasi() {
    var list = appData.beritaList || [];
    var body = !list.length
      ? '<div class="sub-box" style="text-align:center;padding:36px 20px;border-style:dashed;border-color:#f59e0b"><h3 style="margin-bottom:6px">Informasi &amp; Berita Belum Diisi</h3><p style="font-size:0.88rem;color:#475569;margin:0 0 14px">Ruang ini dikelola khusus oleh guru untuk menampilkan judul kegiatan, deskripsi, 4 foto, dan 1 slot video.</p><button class="btn btn-primary" onclick="openAdminBerita()">Isi / Kelola oleh Guru</button></div>'
      : list.map(function (b, i) {
          var fotos = b.fotos || [null, null, null, null];
          var pv = parseVideo(b.video);
          var vidHtml = pv
            ? (pv.kind === 'embed'
                ? '<div class="video-wrap"><iframe src="' + esc(pv.src) + '" allowfullscreen></iframe></div>'
                : pv.kind === 'file'
                  ? '<div class="video-wrap"><video controls preload="metadata" src="' + esc(pv.src) + '"></video></div>'
                  : '<a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="' + esc(pv.src) + '">Buka Tautan Video ↗</a>')
            : '<div class="video-empty">Slot Video Kegiatan (Belum Diisi)</div>';
          return '<div class="sub-box" style="background:#fff">' +
            '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:10px">' +
              '<h3 style="margin:0;color:#022c22"><span class="mono" style="color:#b45309;margin-right:6px">' + String(i + 1).padStart(2, '0') + '.</span>' + esc(b.judul) + '</h3>' +
              (b.tanggal ? '<span style="font-size:0.78rem;color:#64748b">' + esc(b.tanggal) + '</span>' : '') +
            '</div>' +
            (b.deskripsi ? '<p style="font-size:0.88rem;color:#334155;white-space:pre-line;margin:0 0 10px">' + esc(b.deskripsi) + '</p>' : '') +
            '<div style="font-size:0.76rem;font-weight:600;color:#64748b;margin-bottom:6px">Dokumentasi Foto Kegiatan (4 Slot)</div>' +
            '<div class="ram-fotos">' + [0, 1, 2, 3].map(function (idx) {
              var src = fotos[idx];
              if (src) return '<div class="ram-slot filled"><div class="ram-slot-img"><img src="' + src + '" alt="Foto ' + (idx + 1) + '" onclick="openBeritaLightbox(\\'' + esc(b.id) + '\\',' + idx + ')" /></div></div>';
              return '<div class="ram-slot"><div class="ram-slot-img">Slot Foto ' + (idx + 1) + '</div></div>';
            }).join('') + '</div>' +
            '<div style="font-size:0.76rem;font-weight:600;color:#64748b;margin:14px 0 4px">Video Kegiatan (1 Slot)</div>' + vidHtml + '</div>';
        }).join('');
    var lb = state.lightbox
      ? '<div class="lightbox" onclick="closeLightbox()"><div class="lightbox-inner" onclick="event.stopPropagation()"><img src="' + state.lightbox.src + '" alt="Foto" /><p style="color:#fde68a;font-size:0.86rem;margin:8px 0 4px">' + esc(state.lightbox.cap) + '</p><button class="btn btn-outline" onclick="closeLightbox()">Tutup</button></div></div>'
      : '';
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
        '<button class="btn btn-outline" onclick="navigate(\\'beranda\\')">← Beranda</button>' +
        '<button class="btn btn-gold" onclick="openAdminBerita()">⚙ Isi / Kelola oleh Guru</button></div>' +
      '<section class="hero" style="margin-bottom:18px"><p class="hero-kicker">Kampoeng Tahfidz Cilik · Khusus Guru</p>' +
        '<h1 style="font-size:1.6rem">Informasi &amp; Berita</h1>' +
        '<p class="hero-sub">Judul kegiatan, deskripsi, 4 foto dokumentasi, dan 1 slot video yang diisi oleh guru.</p></section>' + body + lb;
  }
  window.openAdminBerita = function () { state.adminTab = 'berita'; navigate('adminPanel'); };
  window.openBeritaLightbox = function (id, idx) {
    var b = (appData.beritaList || []).find(function (x) { return x.id === id; });
    if (b && b.fotos && b.fotos[idx]) { state.lightbox = { src: b.fotos[idx], cap: b.judul + ' — Foto ' + (idx + 1) }; render(); }
  };

  function renderProgram() {
    var acts = appData.ramadhanActivities || [];
    var cal = appData.ramadhanCalendar || {};
    var start = appData.ramadhanStartDate || '2027-02-08';
    var filledCount = Object.keys(cal).length;
    var tabsHtml = '<div class="tabs">' +
      '<button class="' + (state.ramTab === 'kegiatan' ? 'active' : '') + '" onclick="setRamTab(\\'kegiatan\\')">Daftar Kegiatan &amp; Foto (4 Slot)</button>' +
      '<button class="' + (state.ramTab === 'kalender' ? 'active' : '') + '" onclick="setRamTab(\\'kalender\\')">Kalender Bulan Ramadhan</button>' +
    '</div>';

    var body = '';
    if (state.ramTab === 'kegiatan') {
      if (!acts.length) {
        body = '<div class="sub-box" style="text-align:center;padding:36px 20px;border-style:dashed;border-color:#f59e0b">' +
          '<h3 style="margin-bottom:6px">Jadwal Kegiatan Belum Diisi</h3>' +
          '<p style="font-size:0.88rem;color:#475569;margin:0 0 14px">Ruang ini disiapkan untuk Ustadz/Ustadzah menambahkan judul kegiatan, keterangan, serta 4 foto dokumentasi pada masing-masing kegiatan Ramadhan 2027.</p>' +
          '<button class="btn btn-primary" onclick="openAdminRamadhan()">Isi / Kelola oleh Ustadz</button></div>';
      } else {
        body = acts.map(function (a, i) {
          var fotos = a.fotos || [null, null, null, null];
          return '<div class="sub-box" style="background:#fff">' +
            '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:10px">' +
              '<h3 style="margin:0;color:#022c22"><span class="mono" style="color:#b45309;margin-right:6px">' + String(i + 1).padStart(2, '0') + '.</span>' + esc(a.judul) + '</h3>' +
              (a.waktu ? '<span style="font-size:0.78rem;color:#64748b">' + esc(a.waktu) + '</span>' : '') +
            '</div>' +
            (a.keterangan ? '<p style="font-size:0.88rem;color:#334155;white-space:pre-line;margin:0 0 10px">' + esc(a.keterangan) + '</p>' : '') +
            '<div style="font-size:0.76rem;font-weight:600;color:#64748b;margin-bottom:6px">Dokumentasi Foto Kegiatan (4 Slot)</div>' +
            '<div class="ram-fotos">' + [0, 1, 2, 3].map(function (idx) {
              var src = fotos[idx];
              if (src) return '<div class="ram-slot filled"><div class="ram-slot-img"><img src="' + src + '" alt="Foto ' + (idx + 1) + '" onclick="openLightbox(\\'' + esc(a.id) + '\\',' + idx + ')" /></div></div>';
              return '<div class="ram-slot"><div class="ram-slot-img">Slot Foto ' + (idx + 1) + '</div></div>';
            }).join('') + '</div></div>';
        }).join('');
      }
    } else {
      var daysHtml = '';
      for (var d = 1; d <= 30; d++) {
        var info = cal[String(d)];
        var has = Boolean(info && (info.judul || info.keterangan));
        var cls = 'ram-day' + (state.ramDay === d ? ' sel' : (has ? ' has' : ''));
        daysHtml += '<button type="button" class="' + cls + '" onclick="pickRamDay(' + d + ')">' +
          '<div class="ram-day-top"><strong class="mono">' + d + '</strong><span style="font-size:0.65rem;opacity:0.85">' + esc(ramGregLabel(start, d, false)) + '</span></div>' +
          '<div class="ram-day-lbl">' + esc(has ? (info.judul || 'Terjadwal') : '—') + '</div></button>';
      }
      var sel = cal[String(state.ramDay)];
      body = '<div class="sub-box" style="background:#fff">' +
        '<h3>Kalender Kegiatan Ramadhan 1448 H / 2027</h3>' +
        '<p style="font-size:0.8rem;color:#64748b;margin:-6px 0 10px">Perkiraan mulai: ' + esc(ramGregLabel(start, 1, true)) + ' (klik tanggal untuk melihat detail).</p>' +
        '<div class="ram-cal">' + daysHtml + '</div>' +
        '<div class="sub-box" style="background:#fffbeb;border-color:#fcd34d;margin:12px 0 0">' +
          '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong>' + state.ramDay + ' Ramadhan 1448 H</strong><span style="font-size:0.78rem;color:#475569">' + esc(ramGregLabel(start, state.ramDay, true)) + '</span></div>' +
          (sel && (sel.judul || sel.keterangan)
            ? '<p style="margin:8px 0 4px;font-weight:700;color:#022c22">' + esc(sel.judul || 'Kegiatan Ramadhan') + '</p>' +
              (sel.waktu ? '<div style="font-size:0.78rem;color:#475569;margin-bottom:4px">' + esc(sel.waktu) + '</div>' : '') +
              (sel.keterangan ? '<p style="margin:0;font-size:0.86rem;color:#1f2937;white-space:pre-line">' + esc(sel.keterangan) + '</p>' : '')
            : '<p style="margin:8px 0 0;font-size:0.86rem;color:#475569">Belum ada kegiatan dijadwalkan untuk tanggal ini.</p>') +
        '</div></div>';
    }

    var lb = state.lightbox
      ? '<div class="lightbox" onclick="closeLightbox()"><div class="lightbox-inner" onclick="event.stopPropagation()"><img src="' + state.lightbox.src + '" alt="Foto" /><p style="color:#fde68a;font-size:0.86rem;margin:8px 0 4px">' + esc(state.lightbox.cap) + '</p><button class="btn btn-outline" onclick="closeLightbox()">Tutup</button></div></div>'
      : '';

    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
        '<button class="btn btn-outline" onclick="navigate(\\'beranda\\')">← Beranda</button>' +
        '<button class="btn btn-gold" onclick="openAdminRamadhan()">⚙ Isi / Kelola oleh Ustadz</button></div>' +
      '<section class="hero" style="margin-bottom:18px"><p class="hero-kicker">Ramadhan 1448 H / 2027 · Kampoeng Tahfidz Cilik</p>' +
        '<h1 style="font-size:1.6rem">Jadwal Kegiatan Ramadhan 2027</h1>' +
        '<p class="hero-sub">Daftar kegiatan, 4 slot foto dokumentasi, dan kalender kegiatan bulan Ramadhan.</p>' +
        '<div class="hero-status"><strong style="color:#fcd34d">' + acts.length + '</strong> Judul Kegiatan · <strong style="color:#fcd34d">' + filledCount + '</strong> / 30 Hari Kalender Terisi</div></section>' +
      tabsHtml + body + lb;
  }
  window.setRamTab = function (t) { state.ramTab = t; render(); };
  window.pickRamDay = function (d) { state.ramDay = d; render(); };
  window.openAdminRamadhan = function () { state.adminTab = 'ramadhan'; navigate('adminPanel'); };
  window.openLightbox = function (id, idx) {
    var a = (appData.ramadhanActivities || []).find(function (x) { return x.id === id; });
    if (a && a.fotos && a.fotos[idx]) { state.lightbox = { src: a.fotos[idx], cap: a.judul + ' — Foto ' + (idx + 1) }; render(); }
  };
  window.closeLightbox = function () { state.lightbox = null; render(); };

  function renderProfil() {
    var contacts = [
      ['1. Ustadz Sulhan, S.Pd.I','0857-1046-5244','6285710465244'],
      ['2. Ibu Dwy','0821-2293-3503','6282122933503']
    ];
    var uList = appData.ustadzList || [];
    var tabsHtml = '<div class="tabs">' +
      '<button class="' + (state.profilTab === 'kontak' ? 'active' : '') + '" onclick="setProfilTab(\\'kontak\\')">Profil &amp; Kontak Pendaftaran</button>' +
      '<button class="' + (state.profilTab === 'ustadz' ? 'active' : '') + '" onclick="setProfilTab(\\'ustadz\\')">Profil Ustadz / Ustadzah (' + uList.length + ')</button>' +
    '</div>';
    var content = state.profilTab === 'kontak'
      ? '<section class="panel"><h2>Profil Lembaga &amp; Kontak Cinere</h2><p class="panel-lead">Informasi unit lembaga dan nomor WhatsApp resmi pengurus maupun pendaftaran santri baru.</p>' +
          '<div class="form-grid">' +
            '<div><p style="font-size:0.78rem;font-weight:700;color:#64748b;margin:0 0 6px">Unit Lembaga</p>' +
            '<p style="font-size:0.9rem;margin:0 0 4px"><strong>1. Pondok Pesantren Kampoeng Tahfidz Cilik</strong></p>' +
            '<p style="font-size:0.9rem;margin:0 0 12px"><strong>2. SDIT Kampoeng Tahfidz Cilik</strong> (NPSN ' + esc(appData.settings.npsn) + ')</p>' +
            '<p style="font-size:0.9rem"><strong>Alamat:</strong> ' + esc(appData.settings.alamatYayasan) + '</p>' +
            '<a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Kampoeng Tahfidz Cilik ' + appData.settings.alamatYayasan) + '">Buka di Google Maps ↗</a></div>' +
            '<div><p style="font-size:0.78rem;font-weight:700;color:#64748b;margin:0 0 6px">Kontak Pengurus &amp; Pendaftaran</p><div class="list-card">' + contacts.map(function (c) {
              return '<div class="list-row"><div><div style="font-size:0.78rem;color:#475569;font-weight:600">' + c[0] + '</div><div class="mono" style="font-weight:700">' + c[1] + '</div></div><a class="btn btn-primary" style="padding:6px 12px;font-size:0.78rem" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + c[2] + '">Chat WA</a></div>';
            }).join('') + '</div></div></div></section>'
      : '<section class="panel"><h2>Profil Ustadz / Ustadzah</h2><p class="panel-lead">Foto profil, pendidikan, dan bidang pengajaran di Kampoeng Tahfidz Cilik.</p>' +
          (!uList.length
            ? '<div class="sub-box" style="text-align:center;padding:28px 16px;border-style:dashed;border-color:#f59e0b"><h3 style="margin-bottom:6px">Profil Ustadz / Ustadzah Belum Diisi</h3><p style="font-size:0.86rem;color:#475569;margin:0 0 12px">Admin dapat menambahkan foto profil, pendidikan, dan bidang pengajar melalui Panel Admin.</p><button class="btn btn-primary" onclick="openAdminUstadz()">Isi Profil Ustadz / Ustadzah</button></div>'
            : '<div class="ustadz-grid">' + uList.map(function (u) {
                return '<div class="ustadz-card"><img class="ustadz-foto" src="' + (u.foto || DEFAULT_AVATAR) + '" alt="' + esc(u.nama) + '" /><div><h3 style="margin:0 0 4px;font-size:0.98rem;color:#022c22">' + esc(u.nama) + '</h3><p style="margin:0 0 3px;font-size:0.82rem;color:#334155"><strong>Pendidikan:</strong> ' + esc(u.pendidikan) + '</p><p style="margin:0;font-size:0.82rem;color:#334155"><strong>Bidang Pengajar:</strong> ' + esc(u.bidang) + '</p></div></div>';
              }).join('') + '</div>') +
        '</section>';
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
        '<button class="btn btn-outline" onclick="navigate(\\'beranda\\')">← Beranda</button>' +
        '<button class="btn btn-gold" onclick="openAdminUstadz()">⚙ Kelola Profil Ustadz / Ustadzah</button></div>' +
      tabsHtml + content;
  }
  window.setProfilTab = function (t) { state.profilTab = t; render(); };
  window.openAdminUstadz = function () { state.adminTab = 'ustadz'; navigate('adminPanel'); };

  function renderLoginWali() {
    return backBtn() + '<section class="panel"><h2>Login Wali Santri</h2><p class="panel-lead">Masukkan Nomor Induk Santri (NIS) dan kata sandi untuk melihat laporan pribadi ananda.</p>' +
      '<div class="form-grid">' +
        '<div><form onsubmit="submitLoginWali(event)">' +
          '<div class="field"><label>Nomor Induk Santri (NIS)</label><input id="lNis" placeholder="Contoh: 2026001" required /></div>' +
          '<div class="field"><label>Kata Sandi</label><input id="lPass" type="password" placeholder="Masukkan kata sandi" required /></div>' +
          '<button type="submit" class="btn btn-primary">Masuk ke Portal Santri</button>' +
        '</form>' +
        '<p style="font-size:0.84rem;margin-top:12px">Lupa kata sandi? <a href="javascript:void(0)" style="color:#047857;font-weight:600" onclick="document.getElementById(\\'resetBox\\').classList.toggle(\\'hidden\\')">Reset di sini</a></p>' +
        '<form id="resetBox" class="sub-box hidden" onsubmit="submitResetWali(event)"><h3>Reset Kata Sandi</h3>' +
          '<div class="field"><label>NIS</label><input id="rNis" required /></div>' +
          '<div class="field"><label>Nama Lengkap Santri</label><input id="rNama" required /></div>' +
          '<div class="field"><label>Sandi Baru (min. 4 karakter)</label><input id="rPass" type="password" required /></div>' +
          '<button type="submit" class="btn btn-gold">Simpan Sandi Baru</button></form></div>' +
        '<div class="sub-box" style="background:#ecfdf5;border-color:#a7f3d0"><h3>Akun Uji Coba (Demo)</h3>' +
          '<p style="font-size:0.84rem"><strong>2026001</strong> · Muhammad Fatih Al-Ghifari (Sandi: <code class="mono">123456</code>) <button class="btn btn-outline" style="padding:3px 8px;font-size:0.75rem" onclick="document.getElementById(\\'lNis\\').value=\\'2026001\\';document.getElementById(\\'lPass\\').value=\\'123456\\'">Pakai</button></p>' +
          '<p style="font-size:0.84rem"><strong>2026002</strong> · Aisyah Humaira Putri (Sandi: <code class="mono">123456</code>) <button class="btn btn-outline" style="padding:3px 8px;font-size:0.75rem" onclick="document.getElementById(\\'lNis\\').value=\\'2026002\\';document.getElementById(\\'lPass\\').value=\\'123456\\'">Pakai</button></p>' +
          '<p style="font-size:0.78rem;color:#065f46;margin-top:10px">Admin Ustadz: ID <code class="mono">admin</code> · Sandi <code class="mono">admin123</code></p>' +
        '</div></div></section>';
  }
  window.submitLoginWali = function (e) {
    e.preventDefault();
    var nis = document.getElementById('lNis').value.trim();
    var pass = document.getElementById('lPass').value.trim();
    var s = appData.santri[nis];
    if (s && s.pass === pass) {
      state.currentNis = nis;
      showToast('success', 'Selamat datang, wali dari ' + s.nama + '.');
      navigate('laporanSantri');
    } else showToast('error', 'NIS atau kata sandi salah.');
  };
  window.submitResetWali = function (e) {
    e.preventDefault();
    var nis = document.getElementById('rNis').value.trim();
    var nama = document.getElementById('rNama').value.trim().toLowerCase();
    var p = document.getElementById('rPass').value.trim();
    var s = appData.santri[nis];
    if (!s || s.nama.trim().toLowerCase() !== nama) return showToast('error', 'Verifikasi NIS dan nama gagal.');
    if (p.length < 4) return showToast('error', 'Sandi baru minimal 4 karakter.');
    var next = JSON.parse(JSON.stringify(appData));
    next.santri[nis].pass = p;
    saveData(next);
    showToast('success', 'Sandi berhasil diperbarui.');
    render();
  };

  function renderLaporan() {
    var s = appData.santri[state.currentNis];
    if (!s) return renderBeranda();
    var foto = s.foto || DEFAULT_AVATAR, logo = appData.logoYayasan || DEFAULT_LOGO;
    var tabsHtml = '<div class="tabs no-print">' +
      [['rapor','Rapor Tahfidz'],['absensi','Absensi & Adab'],['infaq','Status Infaq'],['penghubung','Buku Penghubung']].map(function (t) {
        return '<button class="' + (state.laporanTab === t[0] ? 'active' : '') + '" onclick="stateTab(\\'' + t[0] + '\\')">' + t[1] + '</button>';
      }).join('') + '</div>';

    var body = '';
    if (state.laporanTab === 'rapor') {
      var hSum = 0;
      var hRows = (s.hafalan || []).map(function (h, i) {
        hSum += Number(h.nilai || 0);
        return '<tr><td class="tc mono">' + (i + 1) + '</td><td class="tc">' + esc(h.juz) + '</td><td><strong>' + esc(h.surat) + '</strong></td><td class="tc">' + esc(h.ayat) + '</td><td class="tc mono"><strong>' + esc(h.nilai) + '</strong></td><td class="tc">' + predikat(h.nilai) + '</td><td>' + esc(h.ket || '-') + '</td></tr>';
      }).join('') || '<tr><td colspan="7" class="tc" style="color:#64748b;padding:14px">Belum ada data setoran hafalan.</td></tr>';
      var hAvg = s.hafalan.length ? (hSum / s.hafalan.length).toFixed(2) : '-';
      var t = s.tahsin || { makhraj: 85, shifat: 85, tajwid: 85, fashahah: 85 };
      var tn = s.tahsinNotes || {};
      var tArr = [
        ['makhraj','Makharijul Huruf (Tempat keluar huruf)',t.makhraj,tn.makhraj],
        ['shifat','Shifatul Huruf (Sifat-sifat huruf)',t.shifat,tn.shifat],
        ['tajwid','Ahkamul Tajwid (Hukum bacaan & mad)',t.tajwid,tn.tajwid],
        ['fashahah','Fashahah & Kelancaran (Tempo tartil)',t.fashahah,tn.fashahah]
      ];
      var tAvg = (tArr.reduce(function (a, b) { return a + Number(b[2] || 0); }, 0) / 4).toFixed(2);
      var k = s.kehadiran || { hadir: 45, sakit: 0, izin: 0, alpha: 0, adab: 'Sangat Baik (A)', ketSikap: 'Mengikuti kegiatan halaqah dengan baik.' };
      body = '<div class="rapor-box">' +
        '<div class="rapor-kop"><img src="' + logo + '" alt="Logo" /><div><div style="font-size:0.78rem;font-weight:700;color:#475569">PONDOK PESANTREN &amp; SDIT KAMPOENG TAHFIDZ CILIK</div><h3>Laporan Hasil Capaian Tahfidzul Qur’an</h3><p>SDIT Kampoeng Tahfidz Cilik · NPSN ' + esc(appData.settings.npsn) + '</p><p>' + esc(appData.settings.alamatYayasan) + '</p></div></div>' +
        '<div class="rapor-id-wrap"><div class="rapor-id-grid">' +
          '<div><strong>Nama Santri:</strong> ' + esc(s.nama) + '</div><div><strong>Semester:</strong> ' + esc(s.semester) + '</div>' +
          '<div><strong>Nomor Induk:</strong> <span class="mono">' + esc(s.nis) + '</span></div><div><strong>Pembimbing:</strong> ' + esc(s.pembimbing) + '</div>' +
          '<div><strong>Kelas:</strong> ' + esc(s.kelas) + '</div><div><strong>Orang Tua/Wali:</strong> ' + esc(s.wali) + '</div>' +
        '</div><img class="pas-foto" src="' + foto + '" alt="Pas Foto" /></div>' +
        '<h4 style="color:#134e4a;margin:14px 0 6px">A. Capaian Setoran Hafalan (Tahfidz Al-Qur’an)</h4>' +
        '<div class="tbl-wrap"><table class="rapor"><thead><tr><th>No</th><th>Juz</th><th>Nama Surat</th><th>Ayat</th><th>Nilai</th><th>Predikat</th><th>Keterangan</th></tr></thead><tbody>' + hRows + '</tbody><tfoot><tr><td colspan="4" style="text-align:right">Rata-Rata Nilai Tahfidz &amp; Predikat:</td><td class="tc mono">' + hAvg + '</td><td class="tc">' + (s.hafalan.length ? predikat(Number(hAvg)) : '-') + '</td><td>Total: ' + s.hafalan.length + ' Setoran</td></tr></tfoot></table></div>' +
        '<h4 style="color:#134e4a;margin:14px 0 6px">B. Penilaian Kualitas Bacaan (Tahsin &amp; Tajwid)</h4>' +
        '<div class="tbl-wrap"><table class="rapor"><thead><tr><th>No</th><th>Aspek Penilaian</th><th>Nilai</th><th>Predikat</th><th>Catatan Evaluasi</th></tr></thead><tbody>' +
          tArr.map(function (a, i) { return '<tr><td class="tc mono">' + (i + 1) + '</td><td>' + a[1] + '</td><td class="tc mono"><strong>' + esc(a[2]) + '</strong></td><td class="tc">' + predikat(a[2]) + '</td><td>' + esc(catatanTahsin(a[0], a[2], a[3])) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><td colspan="2" style="text-align:right">Rata-Rata Nilai Tahsin:</td><td class="tc mono">' + tAvg + '</td><td class="tc">' + predikat(Number(tAvg)) + '</td><td style="font-weight:400;font-size:0.78rem">Evaluasi menyesuaikan nilai aspek.</td></tr></tfoot></table></div>' +
        '<h4 style="color:#134e4a;margin:14px 0 6px">C. Rekapitulasi Kehadiran &amp; Adab Halaqah</h4>' +
        '<div class="tbl-wrap"><table class="rapor"><thead><tr><th>Hadir</th><th>Sakit</th><th>Izin</th><th>Alpha</th><th>Adab &amp; Sikap</th><th>Keterangan Sikap</th></tr></thead><tbody><tr><td class="tc mono"><strong>' + esc(k.hadir) + ' Hari</strong></td><td class="tc mono">' + esc(k.sakit || 0) + '</td><td class="tc mono">' + esc(k.izin || 0) + '</td><td class="tc mono">' + esc(k.alpha || 0) + '</td><td class="tc"><strong>' + esc(k.adab) + '</strong></td><td>' + esc(k.ketSikap) + '</td></tr></tbody></table></div>' +
        '<h4 style="color:#134e4a;margin:14px 0 6px">D. Saran &amp; Motivasi Ustadz/Ustadzah Pembimbing</h4>' +
        '<div class="saran-box">“' + esc(s.saran || "Terus semangat menghafal Al-Qur'an.") + '”</div>' +
        '<p style="font-size:0.76rem;color:#475569"><strong>Keterangan Predikat:</strong> 90–100 = <em>Mumtaz</em> · 80–89 = <em>Jayyid Jiddan</em> · 70–79 = <em>Jayyid</em> · &lt; 70 = <em>Maqbul</em></p>' +
        '<div class="ttd-grid avoid-break"><div>Mengetahui,<br>Orang Tua / Wali Santri<div class="ttd-space"></div><strong>' + esc(s.wali) + '</strong></div><div>Depok, ' + esc(s.tanggalRapor || todayId()) + '<br>Ustadz/Ustadzah Pembimbing<div class="ttd-space"></div><strong>' + esc(s.pembimbing) + '</strong></div><div>Mengetahui,<br>Kepala Sekolah / Pimpinan Lembaga<div class="ttd-space"></div><strong>' + esc(appData.settings.pimpinanYayasan) + '</strong></div></div>' +
      '</div>';
    } else {
      var list = s[state.laporanTab] || [];
      body = '<section class="panel"><h2 style="margin-bottom:14px">' + (state.laporanTab === 'absensi' ? 'Jurnal Absensi & Adab' : state.laporanTab === 'infaq' ? 'Status Administrasi Infaq' : 'Buku Penghubung & Catatan Ustadz') + '</h2>' +
        (list.length ? '<div class="list-card">' + list.map(function (item) {
          return '<div class="list-row"><div><strong>' + esc(item.judul) + '</strong>' + (item.status ? ' <span style="font-size:0.76rem;font-weight:700;color:' + (item.status === 'Lunas' ? '#047857' : '#b45309') + '">· ' + esc(item.status) + '</span>' : '') + '<p style="margin:4px 0 0;font-size:0.86rem;color:#475569">' + esc(item.detail) + '</p></div><span style="font-size:0.76rem;color:#64748b">' + esc(item.tanggal || '') + '</span></div>';
        }).join('') + '</div>' : '<p style="color:#64748b;font-size:0.88rem">Belum ada catatan pada kategori ini.</p>') + '</section>';
    }

    return '<div class="no-print" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
        '<button class="btn btn-outline" onclick="navigate(\\'beranda\\')">← Beranda</button>' +
        (state.laporanTab === 'rapor' ? '<button class="btn btn-primary" onclick="window.print()">🖨 Cetak / Simpan PDF</button>' : '') +
      '</div>' +
      '<div class="santri-hero no-print"><img class="avatar" src="' + foto + '" alt="Foto" /><div><div style="font-size:0.74rem;font-weight:700;color:#065f46">Kartu Akademik Santri</div><div style="font-size:1.1rem;font-weight:800">' + esc(s.nama) + '</div><div style="font-size:0.84rem;color:#475569"><span class="mono">NIS ' + esc(s.nis) + '</span> · ' + esc(s.kelas) + ' · Pembimbing: ' + esc(s.pembimbing) + '</div></div></div>' +
      tabsHtml + body;
  }
  window.stateTab = function (t) { state.laporanTab = t; render(); };

  var adzanTimer = null, lastTrig = '';
  function loadAdzan(city) {
    state.adzanErr = '';
    var d = new Date(), dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0');
    fetch('https://api.aladhan.com/v1/timingsByCity/' + dd + '-' + mm + '-' + d.getFullYear() + '?city=' + encodeURIComponent(city) + '&country=Indonesia&method=20')
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (j) {
        var raw = j.data.timings, clean = {};
        ['Imsak','Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].forEach(function (k) {
          var m = String(raw[k] || '').match(/(\\d{1,2}:\\d{2})/);
          if (m) { var p = m[1].split(':'); clean[k] = p[0].padStart(2, '0') + ':' + p[1].padStart(2, '0'); }
        });
        state.timings = clean;
        var h = j.data.date.hijri;
        state.timingsMeta = todayId() + (h ? ' · ' + h.day + ' ' + h.month.en + ' ' + h.year + ' H' : '');
        if (state.page === 'adzan') render();
      })
      .catch(function () { state.adzanErr = 'Gagal memuat jadwal otomatis. Periksa koneksi internet Anda.'; if (state.page === 'adzan') render(); });
  }
  function renderAdzan() {
    var labels = [['Imsak','Imsak'],['Fajr','Subuh'],['Sunrise','Syuruq'],['Dhuhr','Dzuhur'],['Asr','Ashar'],['Maghrib','Maghrib'],['Isha','Isya']];
    var fardhu = [['Fajr','Subuh'],['Dhuhr','Dzuhur'],['Asr','Ashar'],['Maghrib','Maghrib'],['Isha','Isya']];
    var nextKey = '', nextLabel = '', nextTime = '', countdown = '--:--:--';
    if (state.timings) {
      var now = new Date(), ns = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds(), min = Infinity;
      fardhu.forEach(function (p) {
        var t = state.timings[p[0]]; if (!t) return;
        var sp = t.split(':').map(Number), diff = sp[0] * 3600 + sp[1] * 60 - ns;
        if (diff >= 0 && diff < min) { min = diff; nextKey = p[0]; nextLabel = p[1]; nextTime = t; }
      });
      if (!nextKey && state.timings.Fajr) {
        var sp2 = state.timings.Fajr.split(':').map(Number);
        min = 86400 - ns + sp2[0] * 3600 + sp2[1] * 60; nextKey = 'Fajr'; nextLabel = 'Subuh'; nextTime = state.timings.Fajr;
      }
      if (isFinite(min)) countdown = String(Math.floor(min / 3600)).padStart(2, '0') + ':' + String(Math.floor((min % 3600) / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
    }
    return backBtn() + '<section class="panel"><h2>Pengingat Adzan &amp; MP3 Adzan</h2><p class="panel-lead">Jadwal shalat harian standar Kemenag RI untuk 15 kota besar di Indonesia.</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px">' +
        '<select style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;font:inherit" onchange="setCity(this.value)">' + CITIES.map(function (c) { return '<option value="' + c[0] + '"' + (state.city === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>' +
        '<button class="btn ' + (state.alarm ? 'btn-primary' : 'btn-outline') + '" onclick="toggleAlarm()">' + (state.alarm ? 'Pengingat Otomatis: AKTIF' : 'Aktifkan Pengingat Otomatis') + '</button>' +
        '<button class="btn btn-outline" onclick="loadAdzanBtn()">Muat Ulang</button>' +
      '</div>' +
      '<div class="sub-box" style="background:#f0fdfa;border-color:#99f6e4">' +
        (state.adzanErr ? '<span style="color:#b91c1c">' + esc(state.adzanErr) + '</span>' : state.timings ? '<strong>Kota ' + esc(state.city) + '</strong> · ' + esc(state.timingsMeta) + '<br>Berikutnya: <strong>' + nextLabel + ' (' + nextTime + ')</strong> dalam <span class="mono" style="font-size:1.15rem;font-weight:700" id="adzanCountdown">' + countdown + '</span>' : 'Memuat jadwal shalat...') +
      '</div>' +
      '<div class="prayer-grid">' + labels.map(function (l) { return '<div class="prayer-box ' + (l[0] === nextKey ? 'next' : '') + '"><div class="pname">' + l[1] + '</div><div class="ptime mono">' + ((state.timings && state.timings[l[0]]) || '--:--') + '</div></div>'; }).join('') + '</div>' +
      '<div class="sub-box"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px">' +
        '<select style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;font:inherit" onchange="setAdzanTrack(this.value)">' + ADZAN_TRACKS.map(function (t) { return '<option value="' + t[1] + '"' + (state.adzanTrack === t[1] ? ' selected' : '') + '>' + t[0] + '</option>'; }).join('') + '</select>' +
        '<button class="btn btn-primary" onclick="playAdzanNow()">Putar Adzan</button>' +
        '<button class="btn btn-outline" onclick="playChimeBtn()">Uji Nada Pengingat</button></div>' +
        '<audio id="adzanAudio" controls preload="none" src="' + esc(state.adzanTrack) + '" style="width:100%" onerror="audioErrNote()"></audio>' +
        (state.adzanNote ? '<p style="font-size:0.78rem;color:#92400e;margin:6px 0 0">' + esc(state.adzanNote) + '</p>' : '') +
      '</div></section>';
  }
  window.setCity = function (c) { state.city = c; state.timings = null; render(); loadAdzan(c); };
  window.loadAdzanBtn = function () { state.timings = null; render(); loadAdzan(state.city); };
  window.toggleAlarm = function () { state.alarm = !state.alarm; if (state.alarm && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission(); showToast('info', state.alarm ? 'Pengingat otomatis aktif.' : 'Pengingat otomatis nonaktif.'); render(); };
  window.setAdzanTrack = function (u) { state.adzanTrack = u; state.adzanNote = ''; var a = document.getElementById('adzanAudio'); if (a) a.src = u; };
  window.playAdzanNow = function () { var a = document.getElementById('adzanAudio'); if (!a) return; a.src = state.adzanTrack; a.play().catch(function () { state.adzanNote = 'MP3 eksternal tidak dapat diputar di browser ini. Gunakan Uji Nada Pengingat.'; render(); }); };
  window.playChimeBtn = function () { playChime(); showToast('info', 'Nada pengingat dibunyikan.'); };
  window.audioErrNote = function () { state.adzanNote = 'Sumber MP3 sedang tidak dapat diakses. Gunakan Uji Nada Pengingat sebagai alternatif.'; render(); };
  if (!adzanTimer) {
    adzanTimer = setInterval(function () {
      if (!state.timings) return;
      var now = new Date(), ns = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      if (state.alarm) {
        [['Fajr','Subuh'],['Dhuhr','Dzuhur'],['Asr','Ashar'],['Maghrib','Maghrib'],['Isha','Isya']].forEach(function (p) {
          var key = now.toDateString() + '-' + hhmm;
          if (state.timings[p[0]] === hhmm && lastTrig !== key) {
            lastTrig = key; playChime();
            showToast('info', 'Waktu shalat ' + p[1] + ' (' + hhmm + ') — Kota ' + state.city);
          }
        });
      }
      var el = document.getElementById('adzanCountdown');
      if (el && state.page === 'adzan') {
        var min = Infinity;
        ['Fajr','Dhuhr','Asr','Maghrib','Isha'].forEach(function (k) {
          var t = state.timings[k]; if (!t) return;
          var sp = t.split(':').map(Number), diff = sp[0] * 3600 + sp[1] * 60 - ns;
          if (diff >= 0 && diff < min) min = diff;
        });
        if (!isFinite(min) && state.timings.Fajr) {
          var sp2 = state.timings.Fajr.split(':').map(Number);
          min = 86400 - ns + sp2[0] * 3600 + sp2[1] * 60;
        }
        if (isFinite(min)) el.textContent = String(Math.floor(min / 3600)).padStart(2, '0') + ':' + String(Math.floor((min % 3600) / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
      }
    }, 1000);
  }

  function loadSurah(no) {
    state.surahNo = no; state.surahErr = '';
    if (state.surahCache[no]) { state.surahData = state.surahCache[no]; state.surahLoading = false; render(); return; }
    state.surahLoading = true; state.surahData = null; render();
    fetch('https://equran.id/api/v2/surat/' + no)
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (j) { state.surahCache[no] = j.data; if (state.surahNo === no) { state.surahData = j.data; state.surahLoading = false; render(); } })
      .catch(function () { if (state.surahNo === no) { state.surahErr = 'Gagal memuat surat. Periksa koneksi internet Anda.'; state.surahLoading = false; render(); } });
  }
  function renderSurah() {
    var d = state.surahData;
    var audioUrl = d && d.audioFull ? (d.audioFull['05'] || Object.values(d.audioFull)[0] || '') : '';
    return backBtn() + '<section class="panel"><h2>Surat Pilihan Al-Qur’an</h2><p class="panel-lead">Teks Arab (Amiri), transliterasi Latin, terjemahan Indonesia, dan murottal.</p>' +
      '<div class="tabs">' + SURAH_LIST.map(function (s) { return '<button class="' + (state.surahNo === s[0] ? 'active' : '') + '" onclick="pickSurah(' + s[0] + ')">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sub-box">' +
        (state.surahLoading ? 'Memuat surat...' : state.surahErr ? '<span style="color:#b91c1c">' + esc(state.surahErr) + '</span> <button class="btn btn-outline" onclick="pickSurah(' + state.surahNo + ')">Muat Ulang</button>' : d ?
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><strong>QS. ' + esc(d.namaLatin) + ' (' + esc(d.nama) + ')</strong><div style="font-size:0.78rem;color:#64748b">' + esc(d.arti) + ' · ' + esc(d.jumlahAyat) + ' ayat · Misyari Rasyid Al-Afasy</div></div>' +
          '<div style="display:flex;gap:6px"><button class="btn ' + (state.showLatin ? 'btn-primary' : 'btn-outline') + '" style="padding:5px 10px;font-size:0.76rem" onclick="toggleLatin()">Latin</button><button class="btn ' + (state.showArti ? 'btn-primary' : 'btn-outline') + '" style="padding:5px 10px;font-size:0.76rem" onclick="toggleArti()">Arti</button><button class="btn btn-outline" style="padding:5px 10px;font-size:0.76rem" onclick="chgArab(-2)">A-</button><button class="btn btn-outline" style="padding:5px 10px;font-size:0.76rem" onclick="chgArab(2)">A+</button></div></div>' +
          (audioUrl ? '<audio controls preload="none" src="' + esc(audioUrl) + '" style="width:100%;margin-top:10px"></audio>' : '') : '') +
      '</div>' +
      (d && !state.surahLoading ? '<div class="list-card">' + (d.ayat || []).map(function (a) {
        return '<div style="padding:16px;border-bottom:1px solid #e2e8f0"><div class="mono" style="font-size:0.76rem;color:#065f46;font-weight:700;margin-bottom:6px">QS. ' + d.nomor + ':' + a.nomorAyat + '</div>' +
          '<div class="arabic" style="font-size:' + state.arabicSize + 'px">' + esc(a.teksArab) + '</div>' +
          (state.showLatin ? '<div style="margin-top:8px;font-size:0.86rem;color:#064e3b">' + esc(a.teksLatin) + '</div>' : '') +
          (state.showArti ? '<div style="margin-top:4px;font-size:0.86rem;color:#475569">' + esc(a.teksIndonesia) + '</div>' : '') + '</div>';
      }).join('') + '</div>' : '') + '</section>';
  }
  window.pickSurah = loadSurah;
  window.toggleLatin = function () { state.showLatin = !state.showLatin; render(); };
  window.toggleArti = function () { state.showArti = !state.showArti; render(); };
  window.chgArab = function (d) { state.arabicSize = Math.max(20, Math.min(44, state.arabicSize + d)); render(); };

  function renderAdmin() {
    if (!state.adminAuth) {
      return backBtn() + '<section class="panel" style="max-width:440px;margin:0 auto"><h2>Panel Admin Ustadz</h2><p class="panel-lead">Masuk untuk mengelola akun NIS, rapor, foto resmi, dan backup data.</p>' +
        '<form onsubmit="submitAdminLogin(event)"><div class="field"><label>ID Admin</label><input id="aUser" required placeholder="admin" /></div>' +
        '<div class="field"><label>Kata Sandi Admin</label><input id="aPass" type="password" required /></div>' +
        '<button type="submit" class="btn btn-primary" style="width:100%">Masuk Panel Admin</button></form></section>';
    }
    var keys = Object.keys(appData.santri);
    if (!appData.santri[state.selectedNis]) state.selectedNis = keys[0] || '';
    var s = appData.santri[state.selectedNis];
    var opts = keys.map(function (k) { return '<option value="' + esc(k) + '"' + (k === state.selectedNis ? ' selected' : '') + '>' + esc(k) + ' — ' + esc(appData.santri[k].nama) + '</option>'; }).join('');
    var tabs = '<div class="tabs">' + [['akun','Akun NIS'],['rapor','Rapor & Saran'],['harian','Absensi / Infaq / Pesan'],['foto','Foto & Logo'],['ramadhan','Ramadhan 2027'],['berita','Berita & Info'],['ustadz','Ustadz/Ustadzah'],['data','PPDB & Backup']].map(function (t) {
      return '<button class="' + (state.adminTab === t[0] ? 'active' : '') + '" onclick="setAdmTab(\\'' + t[0] + '\\')">' + t[1] + '</button>';
    }).join('') + '</div>';
    var content = '';
    if (state.adminTab === 'akun') {
      var ed = state.editingNis ? appData.santri[state.editingNis] : null;
      content = '<form class="sub-box" onsubmit="admSaveAkun(event)"><h3>' + (ed ? 'Edit Akun NIS ' + esc(ed.nis) : 'Tambah Akun NIS Baru') + '</h3>' +
        '<div class="form-grid">' +
          '<div class="field"><label>NIS *</label><input id="fnNis" required ' + (ed ? 'disabled value="' + esc(ed.nis) + '"' : '') + ' /></div>' +
          '<div class="field"><label>Password Wali *</label><input id="fnPass" required value="' + esc(ed ? ed.pass : '') + '" /></div>' +
          '<div class="field"><label>Nama Lengkap *</label><input id="fnNama" required value="' + esc(ed ? ed.nama : '') + '" /></div>' +
          '<div class="field"><label>Kelas</label><select id="fnKelas">' + KELAS_OPTIONS.map(function (k) { return '<option' + (ed && ed.kelas === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label>Nama Wali</label><input id="fnWali" value="' + esc(ed ? ed.wali : '') + '" /></div>' +
          '<div class="field"><label>Pembimbing</label><input id="fnPemb" value="' + esc(ed ? ed.pembimbing : 'Ust. Sulhan, S.Pd.I') + '" /></div>' +
        '</div><button type="submit" class="btn btn-primary">' + (ed ? 'Simpan Perubahan' : '+ Buat Akun NIS') + '</button> ' +
        (ed ? '<button type="button" class="btn btn-outline" onclick="admCancelEdit()">Batal</button>' : '') + '</form>' +
        '<div class="list-card">' + keys.map(function (k) {
          var x = appData.santri[k];
          return '<div class="list-row"><div><strong class="mono">' + esc(x.nis) + '</strong> · ' + esc(x.nama) + '<div style="font-size:0.78rem;color:#64748b">' + esc(x.kelas) + ' · Wali: ' + esc(x.wali) + ' · Sandi: ' + esc(x.pass) + '</div></div><div style="display:flex;gap:6px"><button class="btn btn-outline" style="padding:5px 10px;font-size:0.76rem" onclick="admEditAkun(\\'' + esc(k) + '\\')">Edit</button><button class="btn btn-danger" style="padding:5px 10px;font-size:0.76rem" onclick="admDelAkun(\\'' + esc(k) + '\\')">Hapus</button></div></div>';
        }).join('') + '</div>';
    } else if (state.adminTab === 'rapor' && s) {
      var k = s.kehadiran || { hadir: 45, sakit: 0, izin: 0, alpha: 0, adab: 'Sangat Baik (A)', ketSikap: '' };
      content = '<div class="field" style="max-width:420px"><label>Pilih Santri</label><select onchange="admPickNis(this.value)">' + opts + '</select></div>' +
        '<form class="sub-box" onsubmit="admAddHafalan(event)"><h3>A. Tambah Setoran Hafalan</h3><div class="form-grid">' +
          '<div class="field"><label>Juz</label><input id="hJuz" value="Juz 30" /></div>' +
          '<div class="field"><label>Nama Surat *</label><input id="hSurat" required /></div>' +
          '<div class="field"><label>Ayat</label><input id="hAyat" placeholder="1 – 19" /></div>' +
          '<div class="field"><label>Nilai (0–100) *</label><input id="hNilai" type="number" min="0" max="100" required /></div>' +
          '<div class="field"><label>Keterangan</label><input id="hKet" /></div></div>' +
          '<button type="submit" class="btn btn-primary">+ Tambah Baris Hafalan</button>' +
          (s.hafalan.length ? '<div class="list-card" style="margin-top:12px">' + s.hafalan.map(function (h) {
            return '<div class="list-row"><span><strong>' + esc(h.surat) + '</strong> (' + esc(h.juz) + ', ' + esc(h.ayat) + ') — Nilai <strong class="mono">' + esc(h.nilai) + '</strong></span><button type="button" class="btn btn-danger" style="padding:4px 8px;font-size:0.74rem" onclick="admDelHafalan(\\'' + esc(h.id) + '\\')">Hapus</button></div>';
          }).join('') + '</div>' : '') + '</form>' +
        '<div class="sub-box"><h3>B. Tahsin, Kehadiran, Tanggal &amp; Saran</h3><div class="form-grid">' +
          '<div class="field"><label>Makhraj</label><input id="tM" type="number" min="0" max="100" value="' + esc(s.tahsin.makhraj) + '" /></div>' +
          '<div class="field"><label>Shifat</label><input id="tS" type="number" min="0" max="100" value="' + esc(s.tahsin.shifat) + '" /></div>' +
          '<div class="field"><label>Tajwid</label><input id="tT" type="number" min="0" max="100" value="' + esc(s.tahsin.tajwid) + '" /></div>' +
          '<div class="field"><label>Fashahah</label><input id="tF" type="number" min="0" max="100" value="' + esc(s.tahsin.fashahah) + '" /></div>' +
          '<div class="field"><label>Hadir (Hari)</label><input id="kH" type="number" min="0" value="' + esc(k.hadir) + '" /></div>' +
          '<div class="field"><label>Sakit</label><input id="kS" type="number" min="0" value="' + esc(k.sakit || 0) + '" /></div>' +
          '<div class="field"><label>Izin</label><input id="kI" type="number" min="0" value="' + esc(k.izin || 0) + '" /></div>' +
          '<div class="field"><label>Alpha</label><input id="kA" type="number" min="0" value="' + esc(k.alpha || 0) + '" /></div>' +
          '<div class="field"><label>Adab &amp; Sikap</label><input id="kAdab" value="' + esc(k.adab) + '" /></div>' +
          '<div class="field"><label>Semester</label><input id="rSem" value="' + esc(s.semester) + '" /></div>' +
          '<div class="field"><label>Tanggal Rapor</label><input id="rTgl" value="' + esc(s.tanggalRapor || todayId()) + '" /></div></div>' +
          '<div class="field"><label>Keterangan Sikap</label><textarea id="kKet" rows="2">' + esc(k.ketSikap) + '</textarea></div>' +
          '<div class="field"><label>Saran Ustadz</label><textarea id="rSaran" rows="3">' + esc(s.saran) + '</textarea></div>' +
          '<button class="btn btn-gold" onclick="admSaveRapor()">Simpan Rapor Lengkap</button></div>';
    } else if (state.adminTab === 'harian' && s) {
      var listH = s[state.katHarian] || [];
      content = '<form class="sub-box" onsubmit="admAddCatatan(event)"><div class="form-grid">' +
          '<div class="field"><label>Pilih Santri</label><select onchange="admPickNis(this.value)">' + opts + '</select></div>' +
          '<div class="field"><label>Kategori</label><select onchange="admPickKat(this.value)">' +
            '<option value="absensi"' + (state.katHarian === 'absensi' ? ' selected' : '') + '>Absensi &amp; Adab</option>' +
            '<option value="infaq"' + (state.katHarian === 'infaq' ? ' selected' : '') + '>Status Infaq / SPP</option>' +
            '<option value="penghubung"' + (state.katHarian === 'penghubung' ? ' selected' : '') + '>Buku Penghubung</option></select></div>' +
          '<div class="field"><label>Judul *</label><input id="cJudul" required /></div>' +
          (state.katHarian === 'infaq' ? '<div class="field"><label>Status</label><select id="cStat"><option>Lunas</option><option>Belum Lunas</option></select></div>' : '') +
        '</div><div class="field"><label>Detail *</label><textarea id="cDetail" rows="2" required></textarea></div>' +
        '<button type="submit" class="btn btn-primary">+ Simpan Catatan</button></form>' +
        '<div class="list-card">' + (listH.length ? listH.map(function (c) {
          return '<div class="list-row"><div><strong>' + esc(c.judul) + '</strong><p style="margin:3px 0 0;font-size:0.84rem;color:#475569">' + esc(c.detail) + '</p></div><button class="btn btn-danger" style="padding:4px 8px;font-size:0.74rem" onclick="admDelCat(\\'' + esc(c.id) + '\\')">Hapus</button></div>';
        }).join('') : '<div class="list-row" style="color:#64748b">Belum ada catatan.</div>') + '</div>';
    } else if (state.adminTab === 'foto' && s) {
      content = '<div class="form-grid">' +
        '<div class="sub-box"><h3>1. Foto Pribadi Santri</h3><div class="field"><select onchange="admPickNis(this.value)">' + opts + '</select></div>' +
          '<div style="display:flex;align-items:center;gap:14px"><img class="avatar" src="' + (s.foto || DEFAULT_AVATAR) + '" alt="Foto" />' +
          '<input type="file" accept="image/*" onchange="admUpFoto(event)" /></div></div>' +
        '<div class="sub-box"><h3>2. Logo Resmi Lembaga</h3>' +
          '<div style="display:flex;align-items:center;gap:14px;margin-top:26px"><img style="width:68px;height:68px;object-fit:contain;border:1px solid #cbd5e1;border-radius:10px;background:#fff;padding:4px" src="' + (appData.logoYayasan || DEFAULT_LOGO) + '" alt="Logo" />' +
          '<input type="file" accept="image/*" onchange="admUpLogo(event)" /></div></div></div>';
    } else if (state.adminTab === 'ramadhan') {
      var rActs = appData.ramadhanActivities || [];
      var rCal = appData.ramadhanCalendar || {};
      var rStart = appData.ramadhanStartDate || '2027-02-08';
      var rEd = state.ramEditId ? rActs.find(function (x) { return x.id === state.ramEditId; }) : null;
      var rDayInfo = rCal[String(state.ramDay)] || {};
      var rDaysGrid = '';
      for (var rd = 1; rd <= 30; rd++) {
        var rinfo = rCal[String(rd)];
        var rhas = Boolean(rinfo && (rinfo.judul || rinfo.keterangan));
        rDaysGrid += '<button type="button" class="ram-day' + (state.ramDay === rd ? ' sel' : (rhas ? ' has' : '')) + '" onclick="pickRamDay(' + rd + ')"><div class="ram-day-top"><strong class="mono">' + rd + '</strong><span style="font-size:0.65rem;opacity:0.85">' + esc(ramGregLabel(rStart, rd, false)) + '</span></div><div class="ram-day-lbl">' + esc(rhas ? (rinfo.judul || 'Terjadwal') : 'Kosong') + '</div></button>';
      }
      content = '<form class="sub-box" onsubmit="admRamSaveAct(event)"><h3>1. ' + (rEd ? 'Edit Kegiatan Ramadhan' : 'Tambah Kegiatan Ramadhan 2027') + '</h3>' +
        '<div class="form-grid">' +
          '<div class="field"><label>Judul Kegiatan *</label><input id="raJudul" required value="' + esc(rEd ? rEd.judul : '') + '" placeholder="Contoh: Pesantren Kilat" /></div>' +
          '<div class="field"><label>Waktu / Tanggal (Opsional)</label><input id="raWaktu" value="' + esc(rEd ? (rEd.waktu || '') : '') + '" placeholder="10 Ramadhan · 08.00 WIB" /></div>' +
        '</div>' +
        '<div class="field"><label>Keterangan Kegiatan</label><textarea id="raKet" rows="2">' + esc(rEd ? rEd.keterangan : '') + '</textarea></div>' +
        '<button type="submit" class="btn btn-primary">' + (rEd ? 'Simpan Perubahan' : '+ Tambah Kegiatan') + '</button> ' +
        (rEd ? '<button type="button" class="btn btn-outline" onclick="admRamCancelEdit()">Batal</button>' : '') + '</form>' +
        (rActs.length ? rActs.map(function (a, idx) {
          var fotos = a.fotos || [null, null, null, null];
          return '<div class="sub-box" style="background:#fff"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">' +
            '<div><strong>' + (idx + 1) + '. ' + esc(a.judul) + '</strong>' + (a.waktu ? '<div style="font-size:0.76rem;color:#64748b">' + esc(a.waktu) + '</div>' : '') + (a.keterangan ? '<p style="font-size:0.84rem;color:#475569;margin:4px 0 0">' + esc(a.keterangan) + '</p>' : '') + '</div>' +
            '<div style="display:flex;gap:6px"><button type="button" class="btn btn-outline" style="padding:4px 10px;font-size:0.76rem" onclick="admRamEditAct(\\'' + esc(a.id) + '\\')">Edit</button><button type="button" class="btn btn-danger" style="padding:4px 10px;font-size:0.76rem" onclick="admRamDelAct(\\'' + esc(a.id) + '\\')">Hapus</button></div></div>' +
            '<div class="ram-fotos">' + [0, 1, 2, 3].map(function (si) {
              var src = fotos[si];
              return '<div class="ram-slot' + (src ? ' filled' : '') + '"><div class="ram-slot-img">' +
                (src ? '<img src="' + src + '" alt="Slot ' + (si + 1) + '" /><button type="button" class="ram-slot-del" onclick="admRamDelFoto(\\'' + esc(a.id) + '\\',' + si + ')">×</button>' : 'Slot ' + (si + 1)) +
                '</div><label class="ram-slot-btn">' + (src ? 'Ganti Foto ' : 'Upload Foto ') + (si + 1) + '<input type="file" accept="image/*" hidden onchange="admRamUpFoto(event,\\'' + esc(a.id) + '\\',' + si + ')" /></label></div>';
            }).join('') + '</div></div>';
        }).join('') : '<p style="font-size:0.86rem;color:#64748b">Belum ada kegiatan Ramadhan. Tambahkan di formulir atas.</p>') +
        '<div class="sub-box" style="margin-top:20px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px"><h3 style="margin:0">2. Kalender Bulan Ramadhan (1–30)</h3>' +
          '<div style="display:flex;gap:6px;align-items:center"><label style="font-size:0.76rem">Mulai 1 Ramadhan:</label><input id="raStart" type="date" value="' + esc(rStart) + '" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;font:inherit;font-size:0.76rem" /><button type="button" class="btn btn-outline" style="padding:5px 10px;font-size:0.75rem" onclick="admRamSaveStart()">Simpan</button></div></div>' +
          '<div class="ram-cal">' + rDaysGrid + '</div>' +
          '<form onsubmit="admRamSaveDay(event)" class="sub-box" style="background:#fffbeb;border-color:#fcd34d;margin:12px 0 0">' +
            '<h3>Agenda ' + state.ramDay + ' Ramadhan 1448 H (' + esc(ramGregLabel(rStart, state.ramDay, true)) + ')</h3>' +
            '<div class="form-grid">' +
              '<div class="field"><label>Judul Agenda</label><input id="rdJudul" value="' + esc(rDayInfo.judul || '') + '" placeholder="Setoran Juz 30 &amp; Kisah Nabi" /></div>' +
              '<div class="field"><label>Waktu (Opsional)</label><input id="rdWaktu" value="' + esc(rDayInfo.waktu || '') + '" placeholder="08.00 – 11.30 WIB" /></div></div>' +
            '<div class="field"><label>Keterangan</label><textarea id="rdKet" rows="2">' + esc(rDayInfo.keterangan || '') + '</textarea></div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="submit" class="btn btn-primary">Simpan Agenda Hari ' + state.ramDay + '</button>' +
              (rCal[String(state.ramDay)] ? '<button type="button" class="btn btn-danger" onclick="admRamClearDay()">Kosongkan Hari Ini</button>' : '') + '</div></form></div>';
    } else if (state.adminTab === 'berita') {
      var bList = appData.beritaList || [];
      var bEd = state.beritaEditId ? bList.find(function (x) { return x.id === state.beritaEditId; }) : null;
      content = '<form class="sub-box" onsubmit="admBrtSave(event)"><h3>' + (bEd ? 'Edit Kegiatan / Berita' : 'Tambah Informasi &amp; Berita (Khusus Guru)') + '</h3>' +
        '<div class="form-grid">' +
          '<div class="field"><label>Judul Kegiatan *</label><input id="brJudul" required value="' + esc(bEd ? bEd.judul : '') + '" /></div>' +
          '<div class="field"><label>Tanggal (Opsional)</label><input id="brTgl" value="' + esc(bEd ? (bEd.tanggal || '') : '') + '" /></div></div>' +
        '<div class="field"><label>Deskripsi Kegiatan</label><textarea id="brDesk" rows="2">' + esc(bEd ? bEd.deskripsi : '') + '</textarea></div>' +
        '<button type="submit" class="btn btn-primary">' + (bEd ? 'Simpan Perubahan' : '+ Tambah Kegiatan') + '</button> ' +
        (bEd ? '<button type="button" class="btn btn-outline" onclick="admBrtCancelEdit()">Batal</button>' : '') + '</form>' +
        (bList.length ? bList.map(function (b, idx) {
          var fotos = b.fotos || [null, null, null, null];
          var vVal = b.video && String(b.video).indexOf('data:') !== 0 ? b.video : '';
          return '<div class="sub-box" style="background:#fff"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">' +
            '<div><strong>' + (idx + 1) + '. ' + esc(b.judul) + '</strong>' + (b.tanggal ? '<div style="font-size:0.76rem;color:#64748b">' + esc(b.tanggal) + '</div>' : '') + (b.deskripsi ? '<p style="font-size:0.84rem;color:#475569;margin:4px 0 0">' + esc(b.deskripsi) + '</p>' : '') + '</div>' +
            '<div style="display:flex;gap:6px"><button type="button" class="btn btn-outline" style="padding:4px 10px;font-size:0.76rem" onclick="admBrtEdit(\\'' + esc(b.id) + '\\')">Edit</button><button type="button" class="btn btn-danger" style="padding:4px 10px;font-size:0.76rem" onclick="admBrtDel(\\'' + esc(b.id) + '\\')">Hapus</button></div></div>' +
            '<div class="ram-fotos">' + [0, 1, 2, 3].map(function (si) {
              var src = fotos[si];
              return '<div class="ram-slot' + (src ? ' filled' : '') + '"><div class="ram-slot-img">' +
                (src ? '<img src="' + src + '" alt="Slot ' + (si + 1) + '" /><button type="button" class="ram-slot-del" onclick="admBrtDelFoto(\\'' + esc(b.id) + '\\',' + si + ')">×</button>' : 'Slot ' + (si + 1)) +
                '</div><label class="ram-slot-btn">' + (src ? 'Ganti Foto ' : 'Upload Foto ') + (si + 1) + '<input type="file" accept="image/*" hidden onchange="admBrtUpFoto(event,\\'' + esc(b.id) + '\\',' + si + ')" /></label></div>';
            }).join('') + '</div>' +
            '<div class="sub-box" style="background:#fffbeb;border-color:#fcd34d;margin:12px 0 0;padding:10px">' +
              '<div style="font-size:0.76rem;font-weight:700;margin-bottom:6px">1 Slot Video (Tautan YouTube / Drive / MP4 atau File maks. 2 MB)</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap"><input id="brVid-' + esc(b.id) + '" type="url" value="' + esc(vVal) + '" placeholder="https://youtube.com/watch?v=..." style="flex:1;min-width:180px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;font-size:0.8rem" />' +
              '<button type="button" class="btn btn-primary" style="padding:6px 10px;font-size:0.76rem" onclick="admBrtSaveVid(\\'' + esc(b.id) + '\\')">Simpan Tautan</button>' +
              '<label class="btn btn-outline" style="padding:6px 10px;font-size:0.76rem">Unggah Video<input type="file" accept="video/*" hidden onchange="admBrtUpVid(event,\\'' + esc(b.id) + '\\')" /></label>' +
              (b.video ? '<button type="button" class="btn btn-danger" style="padding:6px 10px;font-size:0.76rem" onclick="admBrtDelVid(\\'' + esc(b.id) + '\\')">Hapus Video</button>' : '') + '</div></div></div>';
        }).join('') : '<p style="font-size:0.86rem;color:#64748b">Belum ada kegiatan di Informasi &amp; Berita.</p>');
    } else if (state.adminTab === 'ustadz') {
      var uListAdm = appData.ustadzList || [];
      var uEd = state.ustadzEditId ? uListAdm.find(function (x) { return x.id === state.ustadzEditId; }) : null;
      var uFotoPrev = state.ustadzDraftFoto || (uEd ? uEd.foto : null) || DEFAULT_AVATAR;
      content = '<form class="sub-box" onsubmit="admUstSave(event)"><h3>' + (uEd ? 'Edit Profil Ustadz / Ustadzah' : 'Tambah Profil Ustadz / Ustadzah') + '</h3>' +
        '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;margin-bottom:10px">' +
          '<div style="text-align:center"><img class="ustadz-foto" src="' + uFotoPrev + '" alt="Foto" /><br><label class="btn btn-outline" style="margin-top:6px;padding:4px 8px;font-size:0.74rem">Upload Foto<input type="file" accept="image/*" hidden onchange="admUstDraftFoto(event)" /></label></div>' +
          '<div style="flex:1;min-width:220px"><div class="field"><label>Nama Lengkap *</label><input id="usNama" required value="' + esc(uEd ? uEd.nama : '') + '" placeholder="Ust. Sulhan, S.Pd.I" /></div>' +
          '<div class="form-grid"><div class="field"><label>Pendidikan *</label><input id="usPend" required value="' + esc(uEd ? uEd.pendidikan : '') + '" placeholder="S1 Pendidikan Agama Islam" /></div>' +
          '<div class="field"><label>Bidang Pengajar *</label><input id="usBid" required value="' + esc(uEd ? uEd.bidang : '') + '" placeholder="Tahfidz Juz 30 &amp; Tahsin" /></div></div></div></div>' +
        '<button type="submit" class="btn btn-primary">' + (uEd ? 'Simpan Perubahan' : '+ Tambah Profil') + '</button> ' +
        (uEd ? '<button type="button" class="btn btn-outline" onclick="admUstCancelEdit()">Batal</button>' : '') + '</form>' +
        (uListAdm.length ? '<div class="ustadz-grid">' + uListAdm.map(function (u) {
          return '<div class="ustadz-card" style="flex-direction:column"><div style="display:flex;gap:12px"><img class="ustadz-foto" src="' + (u.foto || DEFAULT_AVATAR) + '" alt="' + esc(u.nama) + '" /><div><strong>' + esc(u.nama) + '</strong><div style="font-size:0.8rem;color:#475569">Pendidikan: ' + esc(u.pendidikan) + '</div><div style="font-size:0.8rem;color:#475569">Bidang: ' + esc(u.bidang) + '</div></div></div><div style="display:flex;gap:6px"><button type="button" class="btn btn-outline" style="padding:4px 10px;font-size:0.75rem" onclick="admUstEdit(\\'' + esc(u.id) + '\\')">Edit</button><button type="button" class="btn btn-danger" style="padding:4px 10px;font-size:0.75rem" onclick="admUstDel(\\'' + esc(u.id) + '\\')">Hapus</button></div></div>';
        }).join('') + '</div>' : '<p style="font-size:0.86rem;color:#64748b">Belum ada profil ustadz/ustadzah.</p>');
    } else if (state.adminTab === 'data') {
      content = '<div class="sub-box"><h3>Backup &amp; Unduh Aplikasi</h3><div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-gold" onclick="downloadCurrentHtml()">⬇ Download HTML Lengkap</button>' +
          '<button class="btn btn-primary" onclick="admExportJson()">Ekspor Backup JSON</button>' +
          '<label class="btn btn-outline">Impor Backup JSON<input type="file" accept="application/json,.json" hidden onchange="admImportJson(event)" /></label>' +
        '</div></div>' +
        '<div class="sub-box"><h3>PPDB Masuk (' + appData.ppdbList.length + ')</h3>' +
          (appData.ppdbList.length ? '<div class="list-card">' + appData.ppdbList.map(function (p) {
            return '<div class="list-row"><div><strong>' + esc(p.nama) + '</strong> (' + esc(p.usia || '-') + ' th)<div style="font-size:0.78rem;color:#64748b">' + esc(p.jenjang) + ' · Wali: ' + esc(p.wali) + ' · ' + esc(p.tanggal) + '</div></div><button class="btn btn-danger" style="padding:4px 8px;font-size:0.74rem" onclick="admDelPpdb(\\'' + esc(p.id) + '\\')">Hapus</button></div>';
          }).join('') + '</div>' : '<p style="font-size:0.86rem;color:#64748b;margin:0">Belum ada pendaftar PPDB tersimpan.</p>') + '</div>';
    }
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px">' +
        '<button class="btn btn-outline" onclick="navigate(\\'beranda\\')">← Beranda</button>' +
        '<button class="btn btn-danger" onclick="admLogout()">Keluar Admin</button></div>' +
      '<section class="panel"><h2>Panel Admin Ustadz</h2><p class="panel-lead">' + keys.length + ' akun santri aktif · ' + appData.ppdbList.length + ' pendaftaran PPDB.</p>' + tabs + content + '</section>';
  }
  window.submitAdminLogin = function (e) {
    e.preventDefault();
    var u = document.getElementById('aUser').value.trim(), p = document.getElementById('aPass').value;
    if (u === appData.settings.adminUser && p === appData.settings.adminPass) { state.adminAuth = true; showToast('success', 'Berhasil masuk Panel Admin.'); render(); }
    else showToast('error', 'ID atau sandi admin salah.');
  };
  window.admLogout = function () { state.adminAuth = false; render(); };
  window.setAdmTab = function (t) { state.adminTab = t; render(); };
  window.admPickNis = function (n) { state.selectedNis = n; render(); };
  window.admPickKat = function (k) { state.katHarian = k; render(); };
  window.admEditAkun = function (n) { state.editingNis = n; render(); };
  window.admCancelEdit = function () { state.editingNis = null; render(); };
  window.admSaveAkun = function (e) {
    e.preventDefault();
    var next = JSON.parse(JSON.stringify(appData));
    var nis = state.editingNis || document.getElementById('fnNis').value.trim();
    var pass = document.getElementById('fnPass').value.trim(), nama = document.getElementById('fnNama').value.trim();
    if (!state.editingNis && next.santri[nis]) return showToast('error', 'NIS sudah terdaftar.');
    var base = next.santri[nis] || { nis: nis, semester: 'Ganjil / 2026–2027', tanggalRapor: todayId(), hafalan: [], tahsin: { makhraj: 88, shifat: 86, tajwid: 87, fashahah: 89 }, kehadiran: { hadir: 45, sakit: 0, izin: 0, alpha: 0, adab: 'Sangat Baik (A)', ketSikap: 'Mengikuti kegiatan halaqah dengan baik.' }, saran: "Terus semangat menghafal Al-Qur'an.", absensi: [], infaq: [], penghubung: [] };
    base.pass = pass; base.nama = nama; base.kelas = document.getElementById('fnKelas').value; base.wali = document.getElementById('fnWali').value.trim() || '-'; base.pembimbing = document.getElementById('fnPemb').value.trim() || 'Ust. Sulhan, S.Pd.I';
    next.santri[nis] = base;
    if (saveData(next)) { state.selectedNis = nis; state.editingNis = null; showToast('success', 'Akun santri disimpan.'); render(); }
  };
  window.admDelAkun = function (nis) {
    var next = JSON.parse(JSON.stringify(appData)); delete next.santri[nis];
    if (saveData(next)) { if (state.currentNis === nis) state.currentNis = null; showToast('success', 'Akun dihapus.'); render(); }
  };
  window.admAddHafalan = function (e) {
    e.preventDefault();
    var next = JSON.parse(JSON.stringify(appData)), s = next.santri[state.selectedNis]; if (!s) return;
    var val = document.getElementById('hNilai').value;
    if (val === '' || Number(val) < 0 || Number(val) > 100) return showToast('error', 'Nilai harus 0–100.');
    s.hafalan.push({ id: uid('h'), juz: document.getElementById('hJuz').value.trim() || 'Juz 30', surat: document.getElementById('hSurat').value.trim(), ayat: document.getElementById('hAyat').value.trim() || 'Lengkap', nilai: clamp(val), ket: document.getElementById('hKet').value.trim() || '-' });
    if (saveData(next)) { showToast('success', 'Setoran ditambahkan.'); render(); }
  };
  window.admDelHafalan = function (id) {
    var next = JSON.parse(JSON.stringify(appData)), s = next.santri[state.selectedNis]; if (!s) return;
    s.hafalan = s.hafalan.filter(function (h) { return h.id !== id; });
    if (saveData(next)) { showToast('success', 'Baris dihapus.'); render(); }
  };
  window.admSaveRapor = function () {
    var next = JSON.parse(JSON.stringify(appData)), s = next.santri[state.selectedNis]; if (!s) return;
    s.tahsin = { makhraj: clamp(document.getElementById('tM').value), shifat: clamp(document.getElementById('tS').value), tajwid: clamp(document.getElementById('tT').value), fashahah: clamp(document.getElementById('tF').value) };
    s.kehadiran = { hadir: Math.max(0, Math.round(Number(document.getElementById('kH').value) || 0)), sakit: Math.max(0, Math.round(Number(document.getElementById('kS').value) || 0)), izin: Math.max(0, Math.round(Number(document.getElementById('kI').value) || 0)), alpha: Math.max(0, Math.round(Number(document.getElementById('kA').value) || 0)), adab: document.getElementById('kAdab').value.trim(), ketSikap: document.getElementById('kKet').value.trim() };
    s.semester = document.getElementById('rSem').value.trim(); s.tanggalRapor = document.getElementById('rTgl').value.trim() || todayId(); s.saran = document.getElementById('rSaran').value.trim();
    if (saveData(next)) showToast('success', 'Rapor berhasil disimpan.');
  };
  window.admAddCatatan = function (e) {
    e.preventDefault();
    var next = JSON.parse(JSON.stringify(appData)), s = next.santri[state.selectedNis]; if (!s) return;
    var item = { id: uid('c'), judul: document.getElementById('cJudul').value.trim(), detail: document.getElementById('cDetail').value.trim(), tanggal: todayId() };
    if (state.katHarian === 'infaq') item.status = document.getElementById('cStat').value;
    s[state.katHarian].unshift(item);
    if (saveData(next)) { showToast('success', 'Catatan disimpan.'); render(); }
  };
  window.admDelCat = function (id) {
    var next = JSON.parse(JSON.stringify(appData)), s = next.santri[state.selectedNis]; if (!s) return;
    s[state.katHarian] = s[state.katHarian].filter(function (c) { return c.id !== id; });
    if (saveData(next)) { showToast('success', 'Catatan dihapus.'); render(); }
  };
  window.admUpFoto = function (e) {
    kompres(e.target.files[0], 320, function (b64) {
      var next = JSON.parse(JSON.stringify(appData)); next.santri[state.selectedNis].foto = b64;
      if (saveData(next)) { showToast('success', 'Foto santri diperbarui.'); render(); }
    });
  };
  window.admUpLogo = function (e) {
    kompres(e.target.files[0], 260, function (b64) {
      var next = JSON.parse(JSON.stringify(appData)); next.logoYayasan = b64;
      if (saveData(next)) { showToast('success', 'Logo lembaga diperbarui.'); render(); }
    });
  };
  window.admExportJson = function () {
    var b = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'backup-kampoeng-tahfidz.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(a.href);
    showToast('success', 'Backup JSON diunduh.');
  };
  window.admImportJson = function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () {
      try { var p = JSON.parse(r.result); if (!p || !p.santri) throw new Error(); if (saveData(p)) { showToast('success', 'Data dipulihkan.'); render(); } }
      catch (err) { showToast('error', 'File JSON tidak valid.'); }
    }; r.readAsText(f);
  };
  window.admDelPpdb = function (id) {
    var next = JSON.parse(JSON.stringify(appData)); next.ppdbList = next.ppdbList.filter(function (p) { return p.id !== id; });
    if (saveData(next)) { showToast('success', 'Entri PPDB dihapus.'); render(); }
  };
  window.admRamSaveAct = function (e) {
    e.preventDefault();
    var j = document.getElementById('raJudul').value.trim(); if (!j) return;
    var w = document.getElementById('raWaktu').value.trim(), k = document.getElementById('raKet').value.trim();
    var next = JSON.parse(JSON.stringify(appData));
    next.ramadhanActivities = Array.isArray(next.ramadhanActivities) ? next.ramadhanActivities : [];
    if (state.ramEditId) {
      next.ramadhanActivities = next.ramadhanActivities.map(function (a) { return a.id === state.ramEditId ? Object.assign({}, a, { judul: j, waktu: w || undefined, keterangan: k }) : a; });
      state.ramEditId = null;
    } else {
      next.ramadhanActivities.push({ id: uid('ram'), judul: j, waktu: w || undefined, keterangan: k, fotos: [null, null, null, null] });
    }
    if (saveData(next)) { showToast('success', 'Kegiatan Ramadhan disimpan.'); render(); }
  };
  window.admRamEditAct = function (id) { state.ramEditId = id; render(); };
  window.admRamCancelEdit = function () { state.ramEditId = null; render(); };
  window.admRamDelAct = function (id) {
    var next = JSON.parse(JSON.stringify(appData));
    next.ramadhanActivities = (next.ramadhanActivities || []).filter(function (a) { return a.id !== id; });
    if (state.ramEditId === id) state.ramEditId = null;
    if (saveData(next)) { showToast('success', 'Kegiatan dihapus.'); render(); }
  };
  window.admRamUpFoto = function (e, id, si) {
    kompres(e.target.files[0], 640, function (b64) {
      var next = JSON.parse(JSON.stringify(appData));
      next.ramadhanActivities = (next.ramadhanActivities || []).map(function (a) {
        if (a.id !== id) return a;
        var fs = a.fotos ? a.fotos.slice(0, 4) : [null, null, null, null];
        while (fs.length < 4) fs.push(null);
        fs[si] = b64;
        return Object.assign({}, a, { fotos: fs });
      });
      if (saveData(next)) { showToast('success', 'Foto Slot ' + (si + 1) + ' diunggah.'); render(); }
    });
  };
  window.admRamDelFoto = function (id, si) {
    var next = JSON.parse(JSON.stringify(appData));
    next.ramadhanActivities = (next.ramadhanActivities || []).map(function (a) {
      if (a.id !== id) return a;
      var fs = a.fotos ? a.fotos.slice(0, 4) : [null, null, null, null];
      while (fs.length < 4) fs.push(null);
      fs[si] = null;
      return Object.assign({}, a, { fotos: fs });
    });
    if (saveData(next)) { showToast('success', 'Foto Slot ' + (si + 1) + ' dihapus.'); render(); }
  };
  window.admRamSaveStart = function () {
    var v = document.getElementById('raStart').value;
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(v)) return showToast('error', 'Tanggal tidak valid.');
    var next = JSON.parse(JSON.stringify(appData)); next.ramadhanStartDate = v;
    if (saveData(next)) { showToast('success', 'Tanggal 1 Ramadhan diperbarui.'); render(); }
  };
  window.admRamSaveDay = function (e) {
    e.preventDefault();
    var j = document.getElementById('rdJudul').value.trim(), w = document.getElementById('rdWaktu').value.trim(), k = document.getElementById('rdKet').value.trim();
    var next = JSON.parse(JSON.stringify(appData));
    next.ramadhanCalendar = next.ramadhanCalendar || {};
    if (!j && !w && !k) delete next.ramadhanCalendar[String(state.ramDay)];
    else next.ramadhanCalendar[String(state.ramDay)] = { judul: j || 'Kegiatan Ramadhan', waktu: w || undefined, keterangan: k || undefined };
    if (saveData(next)) { showToast('success', 'Agenda hari ' + state.ramDay + ' disimpan.'); render(); }
  };
  window.admRamClearDay = function () {
    var next = JSON.parse(JSON.stringify(appData));
    if (next.ramadhanCalendar) delete next.ramadhanCalendar[String(state.ramDay)];
    if (saveData(next)) { showToast('success', 'Agenda dikosongkan.'); render(); }
  };

  window.admBrtSave = function (e) {
    e.preventDefault();
    var j = document.getElementById('brJudul').value.trim(); if (!j) return;
    var t = document.getElementById('brTgl').value.trim(), d = document.getElementById('brDesk').value.trim();
    var next = JSON.parse(JSON.stringify(appData));
    next.beritaList = Array.isArray(next.beritaList) ? next.beritaList : [];
    if (state.beritaEditId) {
      next.beritaList = next.beritaList.map(function (b) { return b.id === state.beritaEditId ? Object.assign({}, b, { judul: j, tanggal: t || undefined, deskripsi: d }) : b; });
      state.beritaEditId = null;
    } else {
      next.beritaList.unshift({ id: uid('brt'), judul: j, tanggal: t || undefined, deskripsi: d, fotos: [null, null, null, null], video: null });
    }
    if (saveData(next)) { showToast('success', 'Kegiatan Informasi & Berita disimpan.'); render(); }
  };
  window.admBrtEdit = function (id) { state.beritaEditId = id; render(); };
  window.admBrtCancelEdit = function () { state.beritaEditId = null; render(); };
  window.admBrtDel = function (id) {
    var next = JSON.parse(JSON.stringify(appData));
    next.beritaList = (next.beritaList || []).filter(function (b) { return b.id !== id; });
    if (state.beritaEditId === id) state.beritaEditId = null;
    if (saveData(next)) { showToast('success', 'Kegiatan dihapus.'); render(); }
  };
  window.admBrtUpFoto = function (e, id, si) {
    kompres(e.target.files[0], 640, function (b64) {
      var next = JSON.parse(JSON.stringify(appData));
      next.beritaList = (next.beritaList || []).map(function (b) {
        if (b.id !== id) return b;
        var fs = b.fotos ? b.fotos.slice(0, 4) : [null, null, null, null];
        while (fs.length < 4) fs.push(null);
        fs[si] = b64;
        return Object.assign({}, b, { fotos: fs });
      });
      if (saveData(next)) { showToast('success', 'Foto Slot ' + (si + 1) + ' diunggah.'); render(); }
    });
  };
  window.admBrtDelFoto = function (id, si) {
    var next = JSON.parse(JSON.stringify(appData));
    next.beritaList = (next.beritaList || []).map(function (b) {
      if (b.id !== id) return b;
      var fs = b.fotos ? b.fotos.slice(0, 4) : [null, null, null, null];
      while (fs.length < 4) fs.push(null);
      fs[si] = null;
      return Object.assign({}, b, { fotos: fs });
    });
    if (saveData(next)) { showToast('success', 'Foto Slot ' + (si + 1) + ' dihapus.'); render(); }
  };
  window.admBrtSaveVid = function (id) {
    var el = document.getElementById('brVid-' + id);
    var v = el ? el.value.trim() : '';
    if (!parseVideo(v)) return showToast('error', 'Tautan video tidak valid.');
    var next = JSON.parse(JSON.stringify(appData));
    next.beritaList = (next.beritaList || []).map(function (b) { return b.id === id ? Object.assign({}, b, { video: v }) : b; });
    if (saveData(next)) { showToast('success', 'Tautan video disimpan.'); render(); }
  };
  window.admBrtUpVid = function (e, id) {
    var f = e.target.files[0]; if (!f) return;
    if (!f.type || f.type.indexOf('video/') !== 0) return showToast('error', 'Harus file video.');
    if (f.size > 2 * 1024 * 1024) return showToast('error', 'Video maks. 2 MB. Gunakan tautan YouTube/Drive untuk video lebih besar.');
    var r = new FileReader(); r.onload = function () {
      var next = JSON.parse(JSON.stringify(appData));
      next.beritaList = (next.beritaList || []).map(function (b) { return b.id === id ? Object.assign({}, b, { video: r.result }) : b; });
      if (saveData(next)) { showToast('success', 'Video diunggah.'); render(); }
    }; r.readAsDataURL(f);
  };
  window.admBrtDelVid = function (id) {
    var next = JSON.parse(JSON.stringify(appData));
    next.beritaList = (next.beritaList || []).map(function (b) { return b.id === id ? Object.assign({}, b, { video: null }) : b; });
    if (saveData(next)) { showToast('success', 'Video dihapus.'); render(); }
  };

  window.admUstDraftFoto = function (e) {
    kompres(e.target.files[0], 360, function (b64) { state.ustadzDraftFoto = b64; render(); });
  };
  window.admUstSave = function (e) {
    e.preventDefault();
    var n = document.getElementById('usNama').value.trim(), p = document.getElementById('usPend').value.trim(), b = document.getElementById('usBid').value.trim();
    if (!n || !p || !b) return;
    var next = JSON.parse(JSON.stringify(appData));
    next.ustadzList = Array.isArray(next.ustadzList) ? next.ustadzList : [];
    if (state.ustadzEditId) {
      next.ustadzList = next.ustadzList.map(function (u) {
        if (u.id !== state.ustadzEditId) return u;
        return { id: u.id, nama: n, pendidikan: p, bidang: b, foto: state.ustadzDraftFoto || u.foto || null };
      });
      state.ustadzEditId = null;
    } else {
      next.ustadzList.push({ id: uid('ust'), nama: n, pendidikan: p, bidang: b, foto: state.ustadzDraftFoto || null });
    }
    state.ustadzDraftFoto = null;
    if (saveData(next)) { showToast('success', 'Profil ustadz/ustadzah disimpan.'); render(); }
  };
  window.admUstEdit = function (id) { state.ustadzEditId = id; state.ustadzDraftFoto = null; render(); };
  window.admUstCancelEdit = function () { state.ustadzEditId = null; state.ustadzDraftFoto = null; render(); };
  window.admUstDel = function (id) {
    var next = JSON.parse(JSON.stringify(appData));
    next.ustadzList = (next.ustadzList || []).filter(function (u) { return u.id !== id; });
    if (state.ustadzEditId === id) { state.ustadzEditId = null; state.ustadzDraftFoto = null; }
    if (saveData(next)) { showToast('success', 'Profil dihapus.'); render(); }
  };

  function render() {
    updateHeader();
    var root = document.getElementById('appRoot');
    if (state.page === 'beranda') root.innerHTML = renderBeranda();
    else if (state.page === 'ppdb') root.innerHTML = renderPpdb();
    else if (state.page === 'prestasi') root.innerHTML = renderPrestasi();
    else if (state.page === 'program') root.innerHTML = renderProgram();
    else if (state.page === 'profil') root.innerHTML = renderProfil();
    else if (state.page === 'loginWali') root.innerHTML = renderLoginWali();
    else if (state.page === 'laporanSantri') root.innerHTML = renderLaporan();
    else if (state.page === 'adzan') root.innerHTML = renderAdzan();
    else if (state.page === 'surah') root.innerHTML = renderSurah();
    else if (state.page === 'adminPanel') root.innerHTML = renderAdmin();
  }

  render();
})();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(data: AppData): void {
  const html = buildStandaloneHtml(data);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `kampoeng-tahfidz-cilik-${stamp}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
