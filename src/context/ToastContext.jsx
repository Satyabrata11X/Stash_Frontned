import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4200 }) => {
      const id = ++toastIdCounter;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      if (duration > 0) {
        window.setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = useMemo(
    () => ({
      success: (message, title) => showToast({ type: 'success', message, title }),
      error: (message, title) =>
        showToast({ type: 'error', message, title, duration: 5500 }),
      info: (message, title) => showToast({ type: 'info', message, title }),
      remove: removeToast,
    }),
    [showToast, removeToast]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((item) => {
          const styles = {
            success: 'border-[#A7F3E9] bg-white text-[#0F172A]',
            error: 'border-rose-200 bg-white text-[#0F172A]',
            info: 'border-slate-200 bg-white text-[#0F172A]',
          };
          const iconMap = {
            success: <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0D9488]" />,
            error: <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />,
            info: <Info className="h-5 w-5 shrink-0 text-[#0D9488]" />,
          };

          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg shadow-slate-900/5 transition-all ${styles[item.type] || styles.info}`}
              role="status"
            >
              {iconMap[item.type] || iconMap.info}
              <div className="min-w-0 flex-1">
                {item.title && (
                  <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                )}
                <p className="text-sm text-slate-600">{item.message}</p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
