import { getCurrentWindow } from "@tauri-apps/api/window";
import { Languages, Minus, Moon, Search, Square, Sun, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { t, type Lang } from "../lib/i18n";

export type ThemeMode = "dark" | "light";

type TopBarProps = {
  lang: Lang;
  theme: ThemeMode;
  searchQuery: string;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onSearchChange: (value: string) => void;
};

export function TopBar({
  lang,
  theme,
  searchQuery,
  onToggleTheme,
  onToggleLang,
  onSearchChange,
}: TopBarProps) {
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const minimizeWindow = () => {
    try {
      void getCurrentWindow().minimize();
    } catch {
      // Fuera de Tauri
    }
  };

  const toggleMaximizeWindow = () => {
    try {
      void getCurrentWindow().toggleMaximize();
    } catch {
      // Fuera de Tauri
    }
  };

  const closeWindow = () => {
    try {
      void getCurrentWindow().close();
    } catch {
      // Fuera de Tauri
    }
  };

  return (
    <header className="h-12 shrink-0 bg-[var(--bg)] px-3 flex items-center justify-between gap-3 select-none">
      {/* Zona izquierda: Logo oficial y marca */}
      <div className="flex items-center gap-2.5 shrink-0" data-tauri-drag-region>
        <img
          src="/logo.svg"
          alt="QuickLink"
          className="h-7 w-7 rounded-[var(--radius-sm)] object-contain shrink-0"
        />
        <span className="text-sm font-semibold tracking-tight text-[var(--fg)] whitespace-nowrap shrink-0">
          QuickLink
        </span>
      </div>

      {/* Zona de arrastre para escritorio */}
      <div className="flex-1 h-full min-w-4" data-tauri-drag-region />

      {/* Zona derecha: Buscador + Tema + Idioma + Controles ventana */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="relative flex items-center">
          <Search
            className="w-3.5 h-3.5 text-[var(--muted)] absolute left-2.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t(lang, "buscar-placeholder")}
            aria-label={t(lang, "buscar-label")}
            className="h-8 w-52 sm:w-64 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--editor-bg)] pl-8 pr-14 text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none transition-colors duration-150"
          />
          <kbd className="pointer-events-none absolute right-2 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px] font-mono text-[var(--muted)]">
            Ctrl+K
          </kbd>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={t(lang, "cambiar-tema")}
          title={t(lang, "cambiar-tema-titulo")}
          className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] text-[12px] font-medium text-[var(--fg)] hover:bg-[var(--surface-2)] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
        >
          {theme === "dark" ? (
            <Sun className="w-3.5 h-3.5 text-[var(--warn)]" aria-hidden="true" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
          )}
          <span>{theme === "dark" ? t(lang, "tema-oscuro") : t(lang, "tema-claro")}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label={t(lang, "cambiar-idioma")}
          title={t(lang, "cambiar-idioma-titulo")}
          className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] text-[12px] font-mono font-semibold text-[var(--fg)] hover:bg-[var(--surface-2)] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
        >
          <Languages className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>{lang.toUpperCase()}</span>
        </button>

        <span
          className="h-4 w-px bg-[var(--line-strong)] shrink-0"
          aria-hidden="true"
        />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={minimizeWindow}
            aria-label={t(lang, "minimizar")}
            title={t(lang, "minimizar")}
            className="h-7 w-7 inline-flex items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleMaximizeWindow}
            aria-label={t(lang, "maximizar")}
            title={t(lang, "maximizar")}
            className="h-7 w-7 inline-flex items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          >
            <Square className="w-3 h-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={closeWindow}
            aria-label={t(lang, "cerrar")}
            title={t(lang, "cerrar")}
            className="h-7 w-7 inline-flex items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
