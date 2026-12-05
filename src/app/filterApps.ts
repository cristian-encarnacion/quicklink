import type { AppEntry } from "../lib/ipc";

/// Filtra por texto (nombre, versión o categoría) y por categoría seleccionada.
/// El filtrado se hace en memoria sobre la lista que devuelve el backend.
export function filterApps(
  apps: AppEntry[],
  search: string,
  selectedCategory: string | null,
): AppEntry[] {
  const term = search.trim().toLowerCase();
  return apps.filter((app) => {
    const matchesSearch =
      term === "" ||
      app.name.toLowerCase().includes(term) ||
      (app.version?.toLowerCase().includes(term) ?? false) ||
      app.categorias.some((category) => category.toLowerCase().includes(term));
    const matchesCategory =
      !selectedCategory || app.categorias.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });
}

/// Une las categorías asignadas a aplicaciones con las creadas por el usuario,
/// sin duplicados y en orden alfabético.
export function collectCategories(apps: AppEntry[], stored: string[]): string[] {
  return Array.from(
    new Set([...apps.flatMap((app) => app.categorias), ...stored].filter(Boolean)),
  ).sort();
}

/// Comprueba si una categoría ya existe, sin distinguir mayúsculas.
export function categoryExists(categories: string[], name: string): boolean {
  const candidate = name.trim().toLowerCase();
  return (
    candidate.length > 0 &&
    categories.some((category) => category.trim().toLowerCase() === candidate)
  );
}
