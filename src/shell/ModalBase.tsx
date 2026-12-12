import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalBaseProps = {
  titleId: string;
  onClose: () => void;
  disableClose?: boolean;
  children: ReactNode;
};

export function ModalBase({
  titleId,
  onClose,
  disableClose = false,
  children,
}: ModalBaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const focusable = el.querySelectorAll<HTMLElement>(
      'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length > 0 && !el.contains(document.activeElement)) {
      focusable[0].focus({ preventScroll: true });
    }
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && !disableClose) {
      event.stopPropagation();
      onClose();
      return;
    }

    if (event.key === "Tab" && containerRef.current) {
      const focusable = Array.from(
        containerRef.current.querySelectorAll<HTMLElement>(
          'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  };

  return createPortal(
    <div
      className="dm-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="presentation"
      onKeyDown={handleKeyDown}
    >
      <div
        ref={containerRef}
        className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-[var(--radius-island)] border border-[var(--line-strong)] bg-[var(--surface)] shadow-2xl p-5 flex flex-col gap-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
