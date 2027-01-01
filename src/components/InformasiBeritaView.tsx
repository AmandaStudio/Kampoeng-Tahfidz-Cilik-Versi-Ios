import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  ImageIcon,
  Newspaper,
  Settings2,
  Video,
  X,
} from 'lucide-react';
import { parseVideoSource } from '../lib/storage';
import { BeritaKegiatan } from '../types';

interface InformasiBeritaViewProps {
  items: BeritaKegiatan[];
  onBack: () => void;
  onOpenAdminBerita: () => void;
}

export function InformasiBeritaView({
  items,
  onBack,
  onOpenAdminBerita,
}: InformasiBeritaViewProps) {
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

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
          onClick={onOpenAdminBerita}
          className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3.5 py-2 text-center text-xs font-semibold text-amber-950 transition hover:bg-amber-100 sm:text-sm"
        >
          <Settings2 className="h-4 w-4 shrink-0" />
          Isi / Kelola oleh Guru
        </button>
      </div>

      {/* Header Banner */}
      <section className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-neutral-950 via-neutral-900 to-emerald-950 p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold text-amber-300">
          Kampoeng Tahfidz Cilik · Dikelola Khusus oleh Guru
        </p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Informasi &amp; Berita
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-200">
          Dokumentasi kegiatan pesantren yang menampilkan judul kegiatan, deskripsi, 4 foto dokumentasi, dan 1 slot video. Konten ini hanya dapat diisi dan diperbarui oleh guru melalui Panel Admin.
        </p>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-amber-500/25 pt-4 text-xs text-stone-200 sm:text-sm">
          <span>
            <strong className="font-mono tabular-nums text-amber-300">{items.length}</strong> Kegiatan Dipublikasikan
          </span>
        </div>
      </section>

      {/* Activity Feed */}
      <section className="mt-5 space-y-5">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-amber-400/80 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-950 text-amber-300">
              <Newspaper className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Informasi &amp; Berita Belum Diisi
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
              Halaman ini disiapkan khusus untuk guru menambahkan judul kegiatan, deskripsi, 4 foto dokumentasi, serta 1 slot video pada masing-masing kegiatan.
            </p>
            <button
              type="button"
              onClick={onOpenAdminBerita}
              className="mt-5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-emerald-900"
            >
              <Settings2 className="h-4 w-4" />
              Masuk Panel Guru untuk Mengisi
            </button>
          </div>
        ) : (
          items.map((item, idx) => {
            const parsedVideo = parseVideoSource(item.video);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-semibold tabular-nums text-amber-700">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-lg font-bold text-emerald-950">{item.judul}</h3>
                  </div>
                  {item.tanggal && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.tanggal}
                    </span>
                  )}
                </div>

                {item.deskripsi && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {item.deskripsi}
                  </p>
                )}

                {/* 4 Photo Slots */}
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    Dokumentasi Foto Kegiatan (4 Slot)
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const src = item.fotos?.[slotIdx];
                      if (src) {
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() =>
                              setLightbox({
                                src,
                                caption: `${item.judul} — Foto ${slotIdx + 1}`,
                              })
                            }
                            className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                          >
                            <img
                              src={src}
                              alt={`${item.judul} — Foto ${slotIdx + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                            />
                            <span className="sr-only">Perbesar foto {slotIdx + 1}</span>
                          </button>
                        );
                      }
                      return (
                        <div
                          key={slotIdx}
                          className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-2 text-center text-slate-400"
                        >
                          <ImageIcon className="h-5 w-5" />
                          <span className="mt-1 text-xs font-medium">Slot Foto {slotIdx + 1}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 1 Video Slot */}
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    Video Kegiatan (1 Slot)
                  </p>
                  {parsedVideo ? (
                    parsedVideo.kind === 'embed' ? (
                      <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-neutral-950">
                        <iframe
                          src={parsedVideo.src}
                          title={`Video ${item.judul}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full"
                        />
                      </div>
                    ) : parsedVideo.kind === 'file' ? (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-neutral-950">
                        <video
                          controls
                          preload="metadata"
                          src={parsedVideo.src}
                          className="max-h-[420px] w-full"
                        />
                      </div>
                    ) : (
                      <a
                        href={parsedVideo.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
                      >
                        <Video className="h-4 w-4" />
                        Buka Tautan Video Kegiatan
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center text-slate-400">
                      <Video className="h-6 w-6" />
                      <span className="mt-1.5 text-xs font-medium">Slot Video Kegiatan (Belum Diisi)</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl bg-neutral-900 p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Tutup foto"
              className="absolute top-5 right-5 rounded-full bg-neutral-950/75 p-2 text-white hover:bg-neutral-950"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.caption}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            <p className="mt-2.5 px-2 pb-1 text-center text-sm font-medium text-amber-200">
              {lightbox.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
