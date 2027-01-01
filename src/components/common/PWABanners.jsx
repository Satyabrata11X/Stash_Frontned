import { RefreshCw, WifiOff, Download, X } from 'lucide-react';
import { usePWA } from '../../context/PWAContext';

export function PWABanners() {
  const { isOnline, needRefresh, applyUpdate, dismissUpdate } = usePWA();

  return (
    <>
      {!isOnline && (
        <div
          className="flex items-center justify-center gap-2 bg-[#0F172A] px-4 py-2 text-xs font-medium text-white"
          role="status"
        >
          <WifiOff className="h-3.5 w-3.5 text-[#5EEAD4]" />
          <span>
            You are offline. Changes and private API data require an active connection.
          </span>
        </div>
      )}

      {needRefresh && (
        <div
          className="fixed bottom-4 left-4 z-[90] flex max-w-sm items-start gap-3 rounded-xl border border-[#A7F3E9] bg-white p-4 shadow-xl shadow-slate-900/10 sm:bottom-6 sm:left-6"
          role="alert"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0D9488]">
            <RefreshCw className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#0F172A]">Update available</p>
            <p className="mt-0.5 text-xs text-slate-600">
              A newer version of STASH is ready. Reload to get the latest updates.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={applyUpdate}
                className="rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
              >
                Reload now
              </button>
              <button
                type="button"
                onClick={dismissUpdate}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Later
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissUpdate}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Dismiss update banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}

export function InstallAppButton({ className = '', compact = false }) {
  const { canInstall, promptInstall } = usePWA();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={promptInstall}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3E9] bg-[#CCFBF1]/50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1] ${className}`}
      title="Install STASH app"
    >
      <Download className="h-3.5 w-3.5" />
      {!compact && <span>Install App</span>}
    </button>
  );
}
