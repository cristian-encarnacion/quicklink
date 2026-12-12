import type { AppEntry } from "../../lib/ipc";

/// Filtra por categoría seleccionada y búsqueda textual en memoria.
export function filterApps(
  apps: AppEntry[],
  selectedCategory: string | null,
  searchQuery = "",
): AppEntry[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return apps.filter((app) => {
    const matchesCategory =
      !selectedCategory || app.categorias.includes(selectedCategory);
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      app.name.toLowerCase().includes(normalizedQuery) ||
      (app.version ?? "").toLowerCase().includes(normalizedQuery) ||
      app.categorias.some((cat) => cat.toLowerCase().includes(normalizedQuery))
    );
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
