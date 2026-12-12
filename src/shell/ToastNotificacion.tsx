import { AlertTriangle, CheckCircle2, Loader2, X, XCircle } from "lucide-react";

export type ToastTone = "ok" | "warn" | "danger" | "info";

export type ToastMessage = {
  id: number;
  tone: ToastTone;
  message: string;
};

type ToastNotificacionProps = {
  toast: ToastMessage | null;
  onDismiss: () => void;
};

export function ToastNotificacion({ toast, onDismiss }: ToastNotificacionProps) {
  if (!toast) return null;

  const borderStyle =
    toast.tone === "ok"
      ? "border-[var(--ok)]"
      : toast.tone === "warn"
        ? "border-[var(--warn)]"
        : toast.tone === "info"
          ? "border-[var(--accent)]"
          : "border-[var(--danger)]";

  const icon =
    toast.tone === "ok" ? (
      <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" aria-hidden="true" />
    ) : toast.tone === "warn" ? (
      <AlertTriangle className="w-4 h-4 text-[var(--warn)] shrink-0" aria-hidden="true" />
    ) : toast.tone === "info" ? (
      <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin shrink-0" aria-hidden="true" />
    ) : (
      <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" aria-hidden="true" />
    );

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-[var(--radius-md)] border ${borderStyle} bg-[var(--surface)] px-3.5 py-2.5 text-[13px] text-[var(--fg)] shadow-xl max-w-md`}
      role="status"
      aria-live="polite"
    >
      {icon}
      <span className="truncate">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-[var(--radius-sm)] p-1 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none transition-colors duration-150 shrink-0"
        aria-label="Cerrar notificación"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
