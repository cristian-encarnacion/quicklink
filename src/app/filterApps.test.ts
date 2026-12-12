import { describe, it, expect } from "vitest";
import type { AppEntry } from "../lib/ipc";
import { categoryExists, collectCategories, filterApps } from "./filterApps";

function app(overrides: Partial<AppEntry> & { id: string }): AppEntry {
  return {
    name: overrides.id,
    version: null,
    icon_path: null,
    categorias: [],
    version_historial: [],
    appimage_path: `/home/u/Applications/${overrides.id}.AppImage`,
    desktop_path: `/home/u/.local/share/applications/quicklink-${overrides.id}.desktop`,
    script_path: `/home/u/.config/quicklink/bin/${overrides.id}.sh`,
    ...overrides,
  };
}

describe("filterApps", () => {
  const apps = [
    app({ id: "calc", name: "Calculadora", version: "1.0.0", categorias: ["Utilidad"] }),
    app({ id: "editor", name: "Editor de Texto", version: "2.0.0", categorias: ["Trabajo"] }),
  ];

  it("devuelve todas las apps cuando no hay categoría seleccionada", () => {
    expect(filterApps(apps, null)).toHaveLength(2);
  });

  it("filtra por categoría seleccionada", () => {
    expect(filterApps(apps, "Utilidad").map((a) => a.id)).toEqual(["calc"]);
  });

  it("devuelve vacío cuando ninguna app coincide con la categoría", () => {
    expect(filterApps(apps, "Juegos")).toEqual([]);
  });
});

describe("collectCategories", () => {
  it("une, deduplica y ordena categorías de apps y del store", () => {
    const apps = [
      app({ id: "a", categorias: ["Utilidad", "Juegos"] }),
      app({ id: "b", categorias: ["Utilidad"] }),
    ];
    expect(collectCategories(apps, ["Trabajo", "Juegos", ""])).toEqual([
      "Juegos",
      "Trabajo",
      "Utilidad",
    ]);
  });
});

describe("categoryExists", () => {
  it("detecta duplicados sin distinguir mayúsculas ni espacios", () => {
    expect(categoryExists(["Trabajo"], "  trabajo ")).toBe(true);
    expect(categoryExists(["Trabajo"], "Juegos")).toBe(false);
    expect(categoryExists(["Trabajo"], "   ")).toBe(false);
  });
});
