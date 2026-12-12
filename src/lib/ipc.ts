import { invoke } from "@tauri-apps/api/core";
import { confirm, open } from "@tauri-apps/plugin-dialog";

// Wrappers tipados de invoke. Ningún otro archivo llama a invoke directamente.

export interface StoreStatus {
  warning: string | null;
}

export interface AppEntry {
  id: string;
  name: string;
  version: string | null;
  icon_path: string | null;
  categorias: string[];
  version_historial: string[];
  appimage_path: string;
  desktop_path: string;
  script_path: string;
}

export async function getStoreStatus(): Promise<StoreStatus> {
  return invoke<StoreStatus>("get_store_status");
}

export async function listApps(): Promise<AppEntry[]> {
  return invoke<AppEntry[]>("list_apps");
}

export async function listCategories(): Promise<string[]> {
  return invoke<string[]>("list_categories");
}

export async function addCategory(name: string): Promise<string[]> {
  return invoke<string[]>("add_category", { name });
}

export async function renameCategory(oldName: string, newName: string): Promise<string[]> {
  return invoke<string[]>("rename_category", { oldName, newName });
}

export async function deleteCategory(name: string): Promise<string[]> {
  return invoke<string[]>("delete_category", { name });
}

export async function openApp(id: string): Promise<void> {
  return invoke<void>("open_app", { id });
}

export async function pickAppImage(): Promise<string | null> {
  const selected = await open({
    multiple: false,
    directory: false,
  });
  if (!selected) return null;
  return Array.isArray(selected) ? selected[0] ?? null : selected;
}

export async function pickIcon(): Promise<string | null> {
  const selected = await open({
    multiple: false,
    directory: false,
    filters: [
      {
        name: "Icono",
        extensions: ["png", "svg", "svgz", "xpm", "jpg", "jpeg", "webp", "ico", "bmp"],
      },
    ],
  });
  if (!selected) return null;
  return Array.isArray(selected) ? selected[0] ?? null : selected;
}

export async function importApp(sourcePath: string): Promise<AppEntry> {
  return invoke<AppEntry>("import_app", { sourcePath });
}

export async function updateApp(
  id: string,
  name: string,
  iconAction: "keep" | "reset" | "set",
  iconSourcePath: string | null,
): Promise<AppEntry> {
  return invoke<AppEntry>("update_app", { id, name, iconAction, iconSourcePath });
}

export async function updateAppVersion(id: string, sourcePath: string): Promise<AppEntry> {
  return invoke<AppEntry>("update_app_version", { id, sourcePath });
}

export async function deleteApp(id: string): Promise<void> {
  return invoke<void>("delete_app", { id });
}

export async function updateAppCategories(
  id: string,
  categorias: string[],
): Promise<AppEntry> {
  return invoke<AppEntry>("update_app_categories", { id, categorias });
}

export async function confirmAction(message: string, title = "Confirmar"): Promise<boolean> {
  return confirm(message, { title, kind: "warning" });
}
