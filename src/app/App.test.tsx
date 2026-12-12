import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { App } from "./App";

vi.mock("../lib/ipc", () => ({
  getStoreStatus: vi.fn(),
  listApps: vi.fn(),
  listCategories: vi.fn(),
  addCategory: vi.fn(),
  renameCategory: vi.fn(),
  deleteCategory: vi.fn(),
  openApp: vi.fn(),
  importApp: vi.fn(),
  pickAppImage: vi.fn(),
  pickIcon: vi.fn(),
  updateApp: vi.fn(),
  updateAppCategories: vi.fn(),
  updateAppVersion: vi.fn(),
  deleteApp: vi.fn(),
  confirmAction: vi.fn(),
}));

vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: vi.fn(() => ({
    minimize: vi.fn(),
    toggleMaximize: vi.fn(),
    close: vi.fn(),
  })),
}));

import {
  addCategory,
  renameCategory,
  deleteCategory,
  getStoreStatus,
  listApps,
  listCategories,
  openApp,
  importApp,
  pickAppImage,
  confirmAction,
} from "../lib/ipc";

const mockGetStoreStatus = getStoreStatus as ReturnType<typeof vi.fn>;
const mockListApps = listApps as ReturnType<typeof vi.fn>;
const mockListCategories = listCategories as ReturnType<typeof vi.fn>;
const mockAddCategory = addCategory as ReturnType<typeof vi.fn>;
const mockRenameCategory = renameCategory as ReturnType<typeof vi.fn>;
const mockDeleteCategory = deleteCategory as ReturnType<typeof vi.fn>;
const mockOpenApp = openApp as ReturnType<typeof vi.fn>;
const mockImportApp = importApp as ReturnType<typeof vi.fn>;
const mockPickAppImage = pickAppImage as ReturnType<typeof vi.fn>;
const mockConfirmAction = confirmAction as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  document.documentElement.classList.remove("light");
  mockGetStoreStatus.mockResolvedValue({ warning: null });
  mockListApps.mockResolvedValue([]);
  mockListCategories.mockResolvedValue([]);
  mockAddCategory.mockResolvedValue([]);
  mockRenameCategory.mockResolvedValue([]);
  mockDeleteCategory.mockResolvedValue([]);
  mockOpenApp.mockResolvedValue(undefined);
  mockImportApp.mockResolvedValue(undefined);
  mockPickAppImage.mockResolvedValue(null);
  mockConfirmAction.mockResolvedValue(true);
});

describe("App", () => {
  it("renderiza el título y logo de la aplicación", () => {
    render(<App />);
    const titulos = screen.getAllByText("QuickLink");
    expect(titulos.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByAltText("QuickLink")).not.toBeNull();
  });

  it("muestra mensaje cuando no hay aplicaciones importadas", async () => {
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText("No hay aplicaciones importadas todavía.")).not.toBeNull()
    );
  });

  it("llama a pickAppImage y importApp al hacer clic en Importar en el sidebar", async () => {
    mockPickAppImage.mockResolvedValue("/ruta/app.AppImage");
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Importar" })).not.toBeNull()
    );
    fireEvent.click(screen.getByRole("button", { name: "Importar" }));
    await waitFor(() => expect(mockPickAppImage).toHaveBeenCalled());
    await waitFor(() =>
      expect(mockImportApp).toHaveBeenCalledWith("/ruta/app.AppImage")
    );
  });

  it("muestra las categorías persistidas al cargar", async () => {
    mockListCategories.mockResolvedValue(["Trabajo"]);
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Filtrar por Trabajo" })
      ).not.toBeNull()
    );
  });

  it("crea una categoría y la persiste con addCategory", async () => {
    mockAddCategory.mockResolvedValue(["Trabajo"]);
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Crear categoría" })
      ).not.toBeNull()
    );
    fireEvent.click(screen.getByRole("button", { name: "Crear categoría" }));
    fireEvent.change(screen.getByLabelText("Nombre de categoría"), {
      target: { value: "Trabajo" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    await waitFor(() => expect(mockAddCategory).toHaveBeenCalledWith("Trabajo"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("edita una categoría existente desde la barra lateral", async () => {
    mockListCategories.mockResolvedValue(["Trabajo"]);
    mockRenameCategory.mockResolvedValue(["Oficina"]);
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Editar categoría Trabajo" }),
      ).not.toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Editar categoría Trabajo" }));
    fireEvent.change(screen.getByLabelText("Nombre de categoría"), {
      target: { value: "Oficina" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(mockRenameCategory).toHaveBeenCalledWith("Trabajo", "Oficina"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("elimina una categoría tras confirmar desde la barra lateral", async () => {
    mockListCategories.mockResolvedValue(["Trabajo"]);
    mockDeleteCategory.mockResolvedValue([]);
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Eliminar categoría Trabajo" }),
      ).not.toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Eliminar categoría Trabajo" }));

    await waitFor(() => expect(mockConfirmAction).toHaveBeenCalled());
    await waitFor(() => expect(mockDeleteCategory).toHaveBeenCalledWith("Trabajo"));
  });

  it("importa un ejecutable de Linux sin extensión .AppImage y muestra feedback durante el proceso", async () => {
    let resolveImport: (value: unknown) => void = () => {};
    mockImportApp.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveImport = resolve;
        }),
    );
    mockPickAppImage.mockResolvedValue("/home/u/Descargas/mi-binario");
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Importar" })).not.toBeNull(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Importar" }));

    await waitFor(() =>
      expect(mockImportApp).toHaveBeenCalledWith("/home/u/Descargas/mi-binario"),
    );
    expect(
      screen.getByText(/Importando mi-binario… Copiando archivo/),
    ).not.toBeNull();
    expect(
      (screen.getByRole("button", { name: "Importando…" }) as HTMLButtonElement).disabled,
    ).toBe(true);

    resolveImport({ id: "app1" });
    await waitFor(() =>
      expect(screen.getByText("Aplicación importada correctamente.")).not.toBeNull(),
    );
  });

  it("muestra advertencia cuando el store tiene warning", async () => {
    mockGetStoreStatus.mockResolvedValue({ warning: "Registro dañado" });
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText(/Registro dañado/)).not.toBeNull()
    );
  });

  it("muestra una fila de tabla alineada cuando hay apps", async () => {
    mockListApps.mockResolvedValue([
      {
        id: "app1",
        name: "App de prueba",
        version: "1.0.0",
        icon_path: null,
        categorias: ["Utilidad"],
        version_historial: [],
        appimage_path: "/home/u/Applications/app1.AppImage",
        desktop_path: "/home/u/.local/share/applications/quicklink-app1.desktop",
        script_path: "/home/u/.config/quicklink/bin/app1.sh",
      },
    ]);
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText("App de prueba")).not.toBeNull()
    );
    expect(screen.getByText("1.0.0")).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Aplicación" })).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Categoría" })).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Versión" })).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Acciones" })).not.toBeNull();
    expect(
      screen.getByRole("button", { name: /Abrir App de prueba/ })
    ).not.toBeNull();
  });

  it("alterna entre Islands Dark e Islands Light en html.light", async () => {
    render(<App />);
    const toggleBtn = screen.getByRole("button", { name: "Cambiar tema" });
    fireEvent.click(toggleBtn);
    await waitFor(() =>
      expect(document.documentElement.classList.contains("light")).toBe(true)
    );
    fireEvent.click(toggleBtn);
    await waitFor(() =>
      expect(document.documentElement.classList.contains("light")).toBe(false)
    );
  });
});
