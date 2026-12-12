import {
  addCategory,
  confirmAction,
  deleteApp,
  deleteCategory,
  getStoreStatus,
  importApp,
  listApps,
  listCategories,
  openApp,
  pickAppImage,
  pickIcon,
  renameCategory,
  updateApp,
  updateAppCategories,
  updateAppVersion,
  type AppEntry,
  type StoreStatus,
} from "../lib/ipc";
import type { IconAction } from "../domains/apps/types";

export interface QuickLinkGateway {
  getStoreStatus(): Promise<StoreStatus>;
  listApps(): Promise<AppEntry[]>;
  listCategories(): Promise<string[]>;
  addCategory(name: string): Promise<string[]>;
  renameCategory(oldName: string, newName: string): Promise<string[]>;
  deleteCategory(name: string): Promise<string[]>;
  openApp(id: string): Promise<void>;
  pickAppImage(): Promise<string | null>;
  pickIcon(): Promise<string | null>;
  importApp(sourcePath: string): Promise<AppEntry>;
  updateApp(
    id: string,
    name: string,
    iconAction: IconAction,
    iconSourcePath: string | null,
  ): Promise<AppEntry>;
  updateAppVersion(id: string, sourcePath: string): Promise<AppEntry>;
  updateAppCategories(id: string, categorias: string[]): Promise<AppEntry>;
  deleteApp(id: string): Promise<void>;
  confirmAction(message: string, title?: string): Promise<boolean>;
}

export const tauriQuickLinkGateway: QuickLinkGateway = {
  getStoreStatus,
  listApps,
  listCategories,
  addCategory,
  renameCategory,
  deleteCategory,
  openApp,
  pickAppImage,
  pickIcon,
  importApp,
  updateApp,
  updateAppVersion,
  updateAppCategories,
  deleteApp,
  confirmAction,
};
