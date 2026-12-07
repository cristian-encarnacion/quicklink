import type { AppEntry } from "../lib/ipc";

/// Filtra por categoría seleccionada. El filtrado se hace en memoria sobre la
/// lista que devuelve el backend.
export function filterApps(
  apps: AppEntry[],
  selectedCategory: string | null,
): AppEntry[] {
  if (!selectedCategory) return apps;
  return apps.filter((app) => app.categorias.includes(selectedCategory));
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
