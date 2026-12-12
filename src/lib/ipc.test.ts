/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getStoreStatus,
  listApps,
  listCategories,
  addCategory,
  renameCategory,
  deleteCategory,
  openApp,
  importApp,
  updateApp,
  updateAppVersion,
  deleteApp,
  pickAppImage,
  pickIcon,
  confirmAction,
} from "./ipc";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
}));

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  confirm: vi.fn(),
}));

import { invoke } from "@tauri-apps/api/core";
import { open, confirm } from "@tauri-apps/plugin-dialog";

const mockInvoke = invoke as ReturnType<typeof vi.fn>;
const mockOpen = open as ReturnType<typeof vi.fn>;
const mockConfirm = confirm as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ipc.ts", () => {
  describe("getStoreStatus", () => {
    it("llama a invoke con get_store_status", async () => {
      mockInvoke.mockResolvedValue({ warning: null });
      await getStoreStatus();
      expect(mockInvoke).toHaveBeenCalledWith("get_store_status");
    });
  });

  describe("listApps", () => {
    it("llama a invoke con list_apps", async () => {
      mockInvoke.mockResolvedValue([]);
      await listApps();
      expect(mockInvoke).toHaveBeenCalledWith("list_apps");
    });
  });

  describe("listCategories", () => {
    it("llama a invoke con list_categories", async () => {
      mockInvoke.mockResolvedValue([]);
      await listCategories();
      expect(mockInvoke).toHaveBeenCalledWith("list_categories");
    });
  });

  describe("addCategory", () => {
    it("llama a invoke con add_category y el nombre", async () => {
      mockInvoke.mockResolvedValue(["Trabajo"]);
      await addCategory("Trabajo");
      expect(mockInvoke).toHaveBeenCalledWith("add_category", {
        name: "Trabajo",
      });
    });
  });

  describe("renameCategory", () => {
    it("llama a invoke con rename_category, oldName y newName", async () => {
      mockInvoke.mockResolvedValue(["Oficina"]);
      await renameCategory("Trabajo", "Oficina");
      expect(mockInvoke).toHaveBeenCalledWith("rename_category", {
        oldName: "Trabajo",
        newName: "Oficina",
      });
    });
  });

  describe("deleteCategory", () => {
    it("llama a invoke con delete_category y el nombre", async () => {
      mockInvoke.mockResolvedValue([]);
      await deleteCategory("Trabajo");
      expect(mockInvoke).toHaveBeenCalledWith("delete_category", {
        name: "Trabajo",
      });
    });
  });

  describe("openApp", () => {
    it("llama a invoke con open_app y el id", async () => {
      mockInvoke.mockResolvedValue(undefined);
      await openApp("app1");
      expect(mockInvoke).toHaveBeenCalledWith("open_app", { id: "app1" });
    });
  });

  describe("importApp", () => {
    it("llama a invoke con import_app y el sourcePath", async () => {
      mockInvoke.mockResolvedValue({ id: "app1" });
      await importApp("/ruta/app.AppImage");
      expect(mockInvoke).toHaveBeenCalledWith("import_app", {
        sourcePath: "/ruta/app.AppImage",
      });
    });
  });

  describe("updateApp", () => {
    it("llama a invoke con update_app y los parámetros", async () => {
      mockInvoke.mockResolvedValue({ id: "app1" });
      await updateApp("app1", "Nuevo nombre", "set", "/ruta/icono.png");
      expect(mockInvoke).toHaveBeenCalledWith("update_app", {
        id: "app1",
        name: "Nuevo nombre",
        iconAction: "set",
        iconSourcePath: "/ruta/icono.png",
      });
    });
  });

  describe("updateAppVersion", () => {
    it("llama a invoke con update_app_version y los parámetros", async () => {
      mockInvoke.mockResolvedValue({ id: "app1" });
      await updateAppVersion("app1", "/ruta/nueva.AppImage");
      expect(mockInvoke).toHaveBeenCalledWith("update_app_version", {
        id: "app1",
        sourcePath: "/ruta/nueva.AppImage",
      });
    });
  });

  describe("deleteApp", () => {
    it("llama a invoke con delete_app y el id", async () => {
      mockInvoke.mockResolvedValue(undefined);
      await deleteApp("app1");
      expect(mockInvoke).toHaveBeenCalledWith("delete_app", { id: "app1" });
    });
  });

  describe("pickAppImage", () => {
    it("devuelve null si el usuario cancela", async () => {
      mockOpen.mockResolvedValue(null);
      const result = await pickAppImage();
      expect(result).toBeNull();
      expect(mockOpen).toHaveBeenCalledWith({
        multiple: false,
        directory: false,
      });
    });

    it("devuelve la ruta seleccionada", async () => {
      mockOpen.mockResolvedValue(["/ruta/app.AppImage"]);
      const result = await pickAppImage();
      expect(result).toBe("/ruta/app.AppImage");
    });
  });

  describe("pickIcon", () => {
    it("devuelve null si el usuario cancela", async () => {
      mockOpen.mockResolvedValue(null);
      const result = await pickIcon();
      expect(result).toBeNull();
    });

    it("devuelve la ruta del ícono seleccionado", async () => {
      mockOpen.mockResolvedValue(["/ruta/icono.png"]);
      const result = await pickIcon();
      expect(result).toBe("/ruta/icono.png");
    });
  });

  describe("confirmAction", () => {
    it("llama a confirm con message y title", async () => {
      mockConfirm.mockResolvedValue(true);
      const result = await confirmAction("¿Seguro?", "Confirmar");
      expect(result).toBe(true);
      expect(mockConfirm).toHaveBeenCalledWith("¿Seguro?", {
        title: "Confirmar",
        kind: "warning",
      });
    });
  });
});
