import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F8FAFC] px-4">
        <Loader2 className="h-7 w-7 animate-spin text-[#0D9488]" />
        <p className="text-sm font-medium text-slate-600">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-[#0D9488]" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="skeleton h-5 w-2/3 rounded-md" />
            <div className="skeleton h-5 w-16 rounded-full" />
          </div>
          <div className="skeleton mt-3 h-4 w-full rounded-md" />
          <div className="skeleton mt-2 h-4 w-4/5 rounded-md" />
          <div className="skeleton mt-4 h-20 w-full rounded-lg" />
          <div className="mt-4 flex gap-2">
            <div className="skeleton h-5 w-16 rounded-full" />
            <div className="skeleton h-5 w-14 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="skeleton h-4 w-24 rounded-md" />
            <div className="skeleton h-9 w-9 rounded-lg" />
          </div>
          <div className="skeleton mt-4 h-8 w-16 rounded-md" />
          <div className="skeleton mt-2 h-3.5 w-32 rounded-md" />
        </div>
      ))}
    </div>
  );
}
