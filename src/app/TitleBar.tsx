import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useState } from "react";
import { t, type Lang } from "../lib/i18n";

type Theme = "light" | "dark";

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme | "system") {
  const root = document.documentElement;
  if (theme === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", theme);
  }
}

function applyLang(lang: Lang) {
  document.documentElement.lang = lang;
}

export function TitleBar({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const [mode, setMode] = useState<Theme | "system">("system");
  const appWindow = getCurrentWindow();

  useEffect(() => {
    applyTheme(mode);
    applyLang(lang);
  }, [mode, lang]);

  const cycleTheme = () => {
    const resolved = mode === "system" ? systemTheme() : mode;
    const next: Theme = resolved === "dark" ? "light" : "dark";
    setMode(next);
  };

  const cycleLang = () => {
    setLang(lang === "es" ? "en" : "es");
  };

  return (
    <header className="titlebar">
      <div className="titlebar-side" aria-hidden="true" data-tauri-drag-region>
        <span aria-hidden="true" style={{ width: "100%", display: "block" }} />
      </div>
      <div className="titlebar-title" data-tauri-drag-region>
        QuickLink
      </div>
      <div className="titlebar-spacer" data-tauri-drag-region>
        <span aria-hidden="true" style={{ width: "100%", display: "block" }} />
      </div>
      <div className="titlebar-actions">
        <button
          type="button"
          className="titlebar-btn titlebar-btn-theme"
          onClick={cycleTheme}
          aria-label={t(lang, "cambiar-tema")}
          title={t(lang, "cambiar-tema-titulo")}
        >
          {t(lang, "tema")}
        </button>
        <button
          type="button"
          className={`titlebar-btn titlebar-btn-lang ${lang}`}
          onClick={cycleLang}
          aria-label="Cambiar idioma"
          title="Cambiar idioma español / inglés"
        >
          lang:{lang}
        </button>
        <button
          type="button"
          className="titlebar-control titlebar-control--min"
          onClick={() => appWindow.minimize()}
          aria-label={t(lang, "minimizar")}
          title={t(lang, "minimizar")}
        >
          <span aria-hidden="true" />
        </button>
        <button
          type="button"
          className="titlebar-control titlebar-control--max"
          onClick={() => appWindow.toggleMaximize()}
          aria-label={t(lang, "maximizar")}
          title={t(lang, "maximizar")}
        >
          <span aria-hidden="true" />
        </button>
        <button
          type="button"
          className="titlebar-control titlebar-control--close"
          onClick={() => appWindow.close()}
          aria-label={t(lang, "cerrar")}
          title={t(lang, "cerrar")}
        >
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
