import { useAppStore } from "../store/useAppStore";
import { CheckCircleIcon, XIcon } from "./Icons";

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[80] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const accent =
          toast.variant === "warning"
            ? "text-amber-400"
            : toast.variant === "info"
              ? "text-sky-400"
              : "text-emerald-400";
        return (
          <div
            key={toast.id}
            className="animate-toast pointer-events-auto flex items-start gap-3 rounded-xl border border-white/[0.12] bg-[#141419]/95 p-3.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
          >
            <CheckCircleIcon className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-5 text-zinc-400">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
