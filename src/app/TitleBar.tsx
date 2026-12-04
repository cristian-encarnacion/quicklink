import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useState } from "react";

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

export function TitleBar() {
  const [mode, setMode] = useState<Theme | "system">("system");
  const appWindow = getCurrentWindow();

  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  const cycleTheme = () => {
    const resolved = mode === "system" ? systemTheme() : mode;
    const next: Theme = resolved === "dark" ? "light" : "dark";
    setMode(next);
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
          aria-label="Cambiar tema"
          title="Cambiar tema claro u oscuro"
        >
          Tema
        </button>
        <button
          type="button"
          className="titlebar-control titlebar-control--min"
          onClick={() => appWindow.minimize()}
          aria-label="Minimizar ventana"
          title="Minimizar"
        >
          <span aria-hidden="true" />
        </button>
        <button
          type="button"
          className="titlebar-control titlebar-control--max"
          onClick={() => appWindow.toggleMaximize()}
          aria-label="Maximizar o restaurar ventana"
          title="Maximizar"
        >
          <span aria-hidden="true" />
        </button>
        <button
          type="button"
          className="titlebar-control titlebar-control--close"
          onClick={() => appWindow.close()}
          aria-label="Cerrar ventana"
          title="Cerrar"
        >
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
