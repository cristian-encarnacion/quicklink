import type { ReactNode } from "react";

type IslaCabeceraProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
};

export function IslaCabecera({ title, subtitle, actions }: IslaCabeceraProps) {
  return (
    <header className="h-11 shrink-0 px-4 border-b border-[var(--line)] flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <h2 className="text-sm font-semibold text-[var(--fg)] whitespace-nowrap shrink-0 m-0">
          {title}
        </h2>
        {subtitle ? (
          <>
            <span className="text-[var(--muted)] text-xs" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-[var(--muted)] dm-tabular truncate">
              {subtitle}
            </span>
          </>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      ) : null}
    </header>
  );
}
