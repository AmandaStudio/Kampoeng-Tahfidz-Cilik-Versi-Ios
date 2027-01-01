import { useState } from 'react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';
import { KONTAK_PENDAFTARAN, buildWhatsAppPpdbUrl } from '../lib/storage';

const DEFAULT_WA_TEXT =
  "Assalamu'alaikum Admin Kampoeng Tahfidz Cilik, saya ingin bertanya informasi terkait pesantren dan pendaftaran santri baru.";

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);

  return (
    <div className="no-print fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      {open && (
        <div
          role="dialog"
          aria-label="Pilih kontak WhatsApp"
          className="w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-emerald-950">Hubungi WhatsApp Resmi</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Pilih pengurus / kontak pendaftaran:
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu WhatsApp"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {KONTAK_PENDAFTARAN.map((c) => (
              <a
                key={c.wa}
                href={buildWhatsAppPpdbUrl(c.wa, DEFAULT_WA_TEXT)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-left transition hover:bg-emerald-100"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-emerald-950">{c.label}</p>
                  <p className="font-mono text-xs tabular-nums text-emerald-800">{c.display}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-emerald-700" />
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Hubungi WhatsApp"
        aria-expanded={open}
        className="wa-float-pulse inline-flex items-center gap-2 rounded-full bg-[#16a34a] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#15803d] active:scale-95"
      >
        {open ? (
          <X className="h-5 w-5 shrink-0" />
        ) : (
          <MessageCircle className="h-5 w-5 shrink-0" />
        )}
        <span className="text-xs sm:text-sm">WhatsApp</span>
      </button>
    </div>
  );
}
