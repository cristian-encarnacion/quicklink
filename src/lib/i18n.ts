export type Lang = "es" | "en";

export const translations: Record<Lang, Record<string, string>> = {
  es: {
    // TitleBar
    tema: "Tema",
    "cambiar-tema": "Cambiar tema",
    "cambiar-tema-titulo": "Cambiar tema claro u oscuro",
    minimizar: "Minimizar ventana",
    maximizar: "Maximizar o restaurar ventana",
    cerrar: "Cerrar ventana",
    // App header
    importar: "Importar",
    "importando": "Importando…",
    "buscar-placeholder": "Buscar por nombre o versión",
    "buscar-aria": "Buscar aplicaciones",
    // Category bar
    todas: "Todas",
    "filtrar-todas": "Filtrar por todas las categorías",
    "filtrar-categoria": "Filtrar por {categoria}",
    // Category selector in edit modal
    "seleccionar-categoria": "Seleccionar categoría",
    "nueva-categoria-placeholder": "Nueva categoría",
    "nombre-categoria": "Nombre de categoría",
    crear: "Crear",
    "crear-categoria": "Crear categoría",
    // Empty states
    "no-apps": "No hay aplicaciones importadas todavía.",
    "no-results": 'No se encontraron aplicaciones con "{busqueda}".',
    // App card actions
    "actualizar-version": "Actualizar versión de {app}",
    "actualizar": "Actualizar",
    "actualizando": "Actualizando…",
    "editar": "Editar",
    "editar-app": "Editar {app}",
    "eliminar": "Eliminar",
    "eliminando": "Eliminando…",
    "eliminar-app": "Eliminar {app}",
    "abrir": "Abrir",
    "abriendo": "Abriendo…",
    "abrir-app": "Abrir {app}",
    // Edit modal
    "editar-aplicacion": "Editar aplicación",
    "nombre": "Nombre",
    "categorias": "Categorías",
    "categorias-placeholder": "trabajo, utilidad, entretenimiento",
    "categorias-hint": "Separa las categorías con comas.",
    "version-historial": "Historial de versiones",
    "version-historial-hint": "Versiones previamente instaladas. La versión actual no se incluye en esta lista.",
    "icono": "Ícono",
    "elegir-icono": "Elegir ícono",
    "restablecer-predeterminado": "Restablecer predeterminado",
    "seleccionado": "Seleccionado: {path}",
    "restablecer-al-guardar": "Se restablecerá al ícono predeterminado al guardar.",
    "sin-cambios-icono": "Sin cambios en el ícono.",
    "cancelar": "Cancelar",
    "guardar": "Guardar",
    "guardando": "Guardando…",
    // Errors
    "error-cargar": "No se pudo cargar la información.",
    "error-abrir": "No se pudo abrir la aplicación.",
    "error-importar": "No se pudo importar la aplicación.",
    "error-actualizar-version": "No se pudo actualizar la versión.",
    "confirm-eliminar": '¿Eliminar "{app}"? Se borrarán los archivos administrados.',
    "confirm-eliminar-titulo": "Eliminar aplicación",
    "error-eliminar": "No se pudo eliminar la aplicación.",
    "error-guardar": "No se pudo guardar los cambios.",
    "error-crear-categoria": "No se pudo crear la categoría.",
  },
  en: {
    // TitleBar
    tema: "Theme",
    "cambiar-tema": "Change theme",
    "cambiar-tema-titulo": "Change light or dark theme",
    minimizar: "Minimize window",
    maximizar: "Maximize or restore window",
    cerrar: "Close window",
    // App header
    importar: "Import",
    "importando": "Importing…",
    "buscar-placeholder": "Search by name or version",
    "buscar-aria": "Search applications",
    // Category bar
    todas: "All",
    "filtrar-todas": "Filter by all categories",
    "filtrar-categoria": "Filter by {categoria}",
    // Category selector in edit modal
    "seleccionar-categoria": "Select category",
    "nueva-categoria-placeholder": "New category",
    "nombre-categoria": "Category name",
    crear: "Create",
    "crear-categoria": "Create category",
    // Empty states
    "no-apps": "No applications imported yet.",
    "no-results": 'No applications found with "{busqueda}".',
    // App card actions
    "actualizar-version": "Update version of {app}",
    "actualizar": "Update",
    "actualizando": "Updating…",
    "editar": "Edit",
    "editar-app": "Edit {app}",
    "eliminar": "Delete",
    "eliminando": "Deleting…",
    "eliminar-app": "Delete {app}",
    "abrir": "Open",
    "abriendo": "Opening…",
    "abrir-app": "Open {app}",
    // Edit modal
    "editar-aplicacion": "Edit application",
    "nombre": "Name",
    "categorias": "Categories",
    "categorias-placeholder": "work, utility, entertainment",
    "categorias-hint": "Separate categories with commas.",
    "version-historial": "Version history",
    "version-historial-hint": "Previously installed versions. The current version is not included in this list.",
    "icono": "Icon",
    "elegir-icono": "Choose icon",
    "restablecer-predeterminado": "Reset default",
    "seleccionado": "Selected: {path}",
    "restablecer-al-guardar": "Will reset to default icon when saving.",
    "sin-cambios-icono": "No changes to icon.",
    "cancelar": "Cancel",
    "guardar": "Save",
    "guardando": "Saving…",
    // Errors
    "error-cargar": "Could not load information.",
    "error-abrir": "Could not open application.",
    "error-importar": "Could not import application.",
    "error-actualizar-version": "Could not update version.",
    "confirm-eliminar": 'Delete "{app}"? Managed files will be deleted.',
    "confirm-eliminar-titulo": "Delete application",
    "error-eliminar": "Could not delete application.",
    "error-guardar": "Could not save changes.",
    "error-crear-categoria": "Could not create the category.",
  },
};

export function t(lang: Lang, key: string, params?: Record<string, string>): string {
  let text = translations[lang][key] ?? translations["es"][key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, v);
    }
  }
  return text;
}
