import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { App } from "./App";

vi.mock("../lib/ipc", () => ({
  getStoreStatus: vi.fn(),
  listApps: vi.fn(),
  listCategories: vi.fn(),
  addCategory: vi.fn(),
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

vi.mock("./useWindowFocus", () => ({
  useWindowFocus: vi.fn(() => true),
}));

vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: vi.fn(() => ({
    isFocused: vi.fn().mockResolvedValue(true),
    onFocusChanged: vi.fn().mockResolvedValue(vi.fn()),
    minimize: vi.fn(),
    toggleMaximize: vi.fn(),
    close: vi.fn(),
  })),
}));

import {
  addCategory,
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
const mockOpenApp = openApp as ReturnType<typeof vi.fn>;
const mockImportApp = importApp as ReturnType<typeof vi.fn>;
const mockPickAppImage = pickAppImage as ReturnType<typeof vi.fn>;
const mockConfirmAction = confirmAction as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  mockGetStoreStatus.mockResolvedValue({ warning: null });
  mockListApps.mockResolvedValue([]);
  mockListCategories.mockResolvedValue([]);
  mockAddCategory.mockResolvedValue([]);
  mockOpenApp.mockResolvedValue(undefined);
  mockImportApp.mockResolvedValue(undefined);
  mockPickAppImage.mockResolvedValue(null);
  mockConfirmAction.mockResolvedValue(true);
});

describe("App", () => {
  it("renderiza el título de la aplicación", () => {
    render(<App />);
    const titulos = screen.getAllByText("QuickLink");
    expect(titulos.length).toBeGreaterThanOrEqual(1);
  });

  it("muestra mensaje cuando no hay aplicaciones importadas", async () => {
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText("No hay aplicaciones importadas todavía.")).not.toBeNull()
    );
  });

  it("muestra el botón Importar", async () => {
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Importar/ })).not.toBeNull()
    );
  });

  it("llama a pickAppImage y importApp al hacer clic en Importar", async () => {
    mockPickAppImage.mockResolvedValue("/ruta/app.AppImage");
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Importar/ })).not.toBeNull()
    );
    fireEvent.click(screen.getByRole("button", { name: /Importar/ }));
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

  it("muestra advertencia cuando el store tiene warning", async () => {
    mockGetStoreStatus.mockResolvedValue({ warning: "Registro dañado" });
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText(/Registro dañado/)).not.toBeNull()
    );
  });

  it("muestra una tarjeta de aplicación cuando hay apps", async () => {
    mockListApps.mockResolvedValue([
      {
        id: "app1",
        name: "App de prueba",
        version: "1.0.0",
        icon_path: null,
        categorias: [],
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
    expect(
      screen.getByRole("button", { name: /Abrir App de prueba/ })
    ).not.toBeNull();
  });

  it("filtra aplicaciones por nombre al buscar", async () => {
    mockListApps.mockResolvedValue([
      {
        id: "app1",
        name: "Calculadora",
        version: "1.0.0",
        icon_path: null,
        categorias: [],
        appimage_path: "/home/u/Applications/app1.AppImage",
        desktop_path: "/home/u/.local/share/applications/quicklink-app1.desktop",
        script_path: "/home/u/.config/quicklink/bin/app1.sh",
      },
      {
        id: "app2",
        name: "Editor de Texto",
        version: "2.0.0",
        icon_path: null,
        categorias: [],
        appimage_path: "/home/u/Applications/app2.AppImage",
        desktop_path: "/home/u/.local/share/applications/quicklink-app2.desktop",
        script_path: "/home/u/.config/quicklink/bin/app2.sh",
      },
    ]);
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText("Calculadora")).not.toBeNull()
    );
    expect(screen.getByText("Editor de Texto")).not.toBeNull();

    const searchInput = screen.getByLabelText("Buscar aplicaciones");
    fireEvent.input(searchInput, { target: { value: "Calculadora" } });

    await waitFor(() =>
      expect(screen.queryByText("Editor de Texto")).toBeNull()
    );
    expect(screen.getByText("Calculadora")).not.toBeNull();
  });

  it("filtra aplicaciones por versión al buscar", async () => {
    mockListApps.mockResolvedValue([
      {
        id: "app1",
        name: "Calculadora",
        version: "1.0.0",
        icon_path: null,
        categorias: [],
        appimage_path: "/home/u/Applications/app1.AppImage",
        desktop_path: "/home/u/.local/share/applications/quicklink-app1.desktop",
        script_path: "/home/u/.config/quicklink/bin/app1.sh",
      },
      {
        id: "app2",
        name: "Editor de Texto",
        version: "2.0.0",
        icon_path: null,
        categorias: [],
        appimage_path: "/home/u/Applications/app2.AppImage",
        desktop_path: "/home/u/.local/share/applications/quicklink-app2.desktop",
        script_path: "/home/u/.config/quicklink/bin/app2.sh",
      },
    ]);
    render(<App />);

    const searchInput = screen.getByLabelText("Buscar aplicaciones");
    fireEvent.input(searchInput, { target: { value: "2.0.0" } });

    await waitFor(() =>
      expect(screen.queryByText("Calculadora")).toBeNull()
    );
    expect(screen.getByText("Editor de Texto")).not.toBeNull();
  });
});
