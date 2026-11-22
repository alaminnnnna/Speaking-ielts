import { RefreshCw, X } from 'lucide-react';
import { usePWA } from '../../hooks/usePWA';

export function PWAUpdateToast() {
  const { needRefresh, applyUpdate, dismissUpdate } = usePWA();

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 top-16 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-[#101828]/15 bg-[#101828] px-4 py-3 text-white shadow-xl"
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs font-extrabold tracking-tight text-[#FFD400]">
          Update available
        </p>
        <p className="text-xs text-white/80">
          A fresher build &amp; offline cache is ready.
        </p>
      </div>

      <button
        type="button"
        data-haptic="success"
        onClick={() => void applyUpdate()}
        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[#FFD400] px-3.5 text-xs font-extrabold text-[#101828] hover:bg-[#f2c800]"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Update</span>
      </button>

      <button
        type="button"
        onClick={dismissUpdate}
        aria-label="Dismiss update notification"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
