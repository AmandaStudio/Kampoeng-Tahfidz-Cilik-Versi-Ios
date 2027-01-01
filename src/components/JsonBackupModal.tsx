import { FileJson, Layers, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { ParsedBackup } from '../lib/storage';

interface JsonBackupModalProps {
  backup: ParsedBackup | null;
  allowAuthOverwrite: boolean;
  onCancel: () => void;
  onConfirm: (mode: 'merge' | 'replace') => void;
}

export function JsonBackupModal({
  backup,
  allowAuthOverwrite,
  onCancel,
  onConfirm,
}: JsonBackupModalProps) {
  if (!backup) return null;

  const { summary, isPublicOnly, exportedAt } = backup;
  const formattedDate = exportedAt
    ? new Date(exportedAt).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <FileJson className="h-5 w-5" />
            </span>
            <div>
              <h3 id="backup-modal-title" className="text-base font-bold text-slate-900">
                Impor File Backup JSON
              </h3>
              <p className="text-xs text-slate-500">
                {isPublicOnly ? 'File Sinkronisasi Wali / Publik' : 'File Backup Penuh Admin'}
                {formattedDate ? ` · ${formattedDate}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
          <div>
            Santri (NIS): <strong className="font-mono tabular-nums text-slate-900">{summary.santri}</strong>
          </div>
          <div>
            Berita &amp; Info: <strong className="font-mono tabular-nums text-slate-900">{summary.berita}</strong>
          </div>
          <div>
            Kegiatan Ramadhan:{' '}
            <strong className="font-mono tabular-nums text-slate-900">{summary.ramadhan}</strong>
          </div>
          <div>
            Hari Kalender:{' '}
            <strong className="font-mono tabular-nums text-slate-900">{summary.ramadhanDays}</strong>
          </div>
          <div>
            Profil Ustadz:{' '}
            <strong className="font-mono tabular-nums text-slate-900">{summary.ustadzProfiles}</strong>
          </div>
          <div>
            Logo Lembaga:{' '}
            <strong className="text-slate-900">{summary.hasLogo ? 'Ada' : 'Default'}</strong>
          </div>
          {!isPublicOnly && (
            <>
              <div>
                Data PPDB:{' '}
                <strong className="font-mono tabular-nums text-slate-900">{summary.ppdb}</strong>
              </div>
              <div>
                Akun Ustadz:{' '}
                <strong className="font-mono tabular-nums text-slate-900">{summary.ustadzAccounts}</strong>
              </div>
            </>
          )}
        </div>

        {(isPublicOnly || !allowAuthOverwrite) && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Kredensial Super Admin dan akun login Ustadz di perangkat ini akan tetap dipertahankan dan tidak ditimpa.
            </span>
          </p>
        )}

        <p className="mt-4 text-xs leading-relaxed text-slate-600">
          Pilih cara penerapan data ke perangkat ini:
        </p>

        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onConfirm('merge')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            <Layers className="h-4 w-4" />
            Gabungkan dengan Data Saat Ini (Disarankan)
          </button>
          <button
            type="button"
            onClick={() => onConfirm('replace')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-400 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-950 transition hover:bg-amber-100"
          >
            <RefreshCw className="h-4 w-4" />
            Ganti Seluruh Data Lokal dengan Backup Ini
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
