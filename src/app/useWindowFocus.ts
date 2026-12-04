import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useState } from "react";

/** Indica si la ventana de la app tiene el foco del sistema. */
export function useWindowFocus(): boolean {
  const [focused, setFocused] = useState(true);

  useEffect(() => {
    let activo = true;
    const appWindow = getCurrentWindow();

    void appWindow.isFocused().then(
      (value) => {
        if (activo) setFocused(value);
      },
      () => {
        // Fuera de Tauri (vite dev) no hay IPC: se conserva el estado inicial.
      },
    );

    let unlisten: (() => void) | undefined;
    void appWindow
      .onFocusChanged(({ payload }) => {
        if (activo) setFocused(payload);
      })
      .then((fn) => {
        if (activo) unlisten = fn;
        else void fn();
      })
      .catch(() => {
        // Fuera de Tauri (vite dev) no hay eventos de ventana.
      });

    return () => {
      activo = false;
      if (unlisten) void unlisten();
    };
  }, []);

  return focused;
}
