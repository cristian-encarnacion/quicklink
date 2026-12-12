import { LayoutGrid, Loader2, Moon, PackagePlus, Sun } from "lucide-react";
import { t, type Lang } from "../lib/i18n";
import type { ThemeMode } from "./TopBar";

type RailProps = {
  lang: Lang;
  theme: ThemeMode;
  importing: boolean;
  onShowLibrary: () => void;
  onImportPackage: () => void;
  onToggleTheme: () => void;
};

export function Rail({
  lang,
  theme,
  importing,
  onShowLibrary,
  onImportPackage,
  onToggleTheme,
}: RailProps) {
  return (
    <aside
      className="w-14 shrink-0 bg-[var(--bg)] flex flex-col items-center justify-between py-1 select-none"
      aria-label={t(lang, "rail-navegacion")}
    >
      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={onShowLibrary}
          aria-label={t(lang, "rail-biblioteca")}
          title={t(lang, "rail-biblioteca")}
          className="h-11 w-11 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-soft)] text-[var(--accent)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
        >
          <LayoutGrid className="w-[22px] h-[22px]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onImportPackage}
          disabled={importing}
          aria-busy={importing}
          aria-label={importing ? t(lang, "importando") : t(lang, "importar")}
          title={importing ? t(lang, "importando") : t(lang, "importar")}
          className="h-11 w-11 inline-flex items-center justify-center rounded-[var(--radius-md)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] disabled:opacity-75 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
        >
          {importing ? (
            <Loader2 className="w-[22px] h-[22px] animate-spin text-[var(--accent)]" aria-hidden="true" />
          ) : (
            <PackagePlus className="w-[22px] h-[22px]" aria-hidden="true" />
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={t(lang, "cambiar-tema-titulo")}
        title={t(lang, "cambiar-tema-titulo")}
        className="h-11 w-11 inline-flex items-center justify-center rounded-[var(--radius-md)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
      >
        {theme === "dark" ? (
          <Sun className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Moon className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </aside>
  );
}
