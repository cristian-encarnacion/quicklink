import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { App } from "./App";

vi.mock("../lib/ipc", () => ({
  getStoreStatus: vi.fn(),
  listApps: vi.fn(),
  openApp: vi.fn(),
  importApp: vi.fn(),
  pickAppImage: vi.fn(),
  pickIcon: vi.fn(),
  updateApp: vi.fn(),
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
  getStoreStatus,
  listApps,
  openApp,
  importApp,
  pickAppImage,
  confirmAction,
} from "../lib/ipc";

const mockGetStoreStatus = getStoreStatus as ReturnType<typeof vi.fn>;
const mockListApps = listApps as ReturnType<typeof vi.fn>;
const mockOpenApp = openApp as ReturnType<typeof vi.fn>;
const mockImportApp = importApp as ReturnType<typeof vi.fn>;
const mockPickAppImage = pickAppImage as ReturnType<typeof vi.fn>;
const mockConfirmAction = confirmAction as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  mockGetStoreStatus.mockResolvedValue({ warning: null });
  mockListApps.mockResolvedValue([]);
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
      expect(
        screen.getByText("No hay aplicaciones importadas todavía.")
      ).toBeInTheDocument()
    );
  });

  it("muestra el botón Importar", async () => {
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /Importar/ })
      ).toBeInTheDocument()
    );
  });

  it("llama a pickAppImage y importApp al hacer clic en Importar", async () => {
    mockPickAppImage.mockResolvedValue("/ruta/app.AppImage");
    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Importar/ })).toBeInTheDocument()
    );
    fireEvent.click(screen.getByRole("button", { name: /Importar/ }));
    await waitFor(() => expect(mockPickAppImage).toHaveBeenCalled());
    await waitFor(() =>
      expect(mockImportApp).toHaveBeenCalledWith("/ruta/app.AppImage")
    );
  });

  it("muestra advertencia cuando el store tiene warning", async () => {
    mockGetStoreStatus.mockResolvedValue({ warning: "Registro dañado" });
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText(/Registro dañado/)).toBeInTheDocument()
    );
  });

  it("muestra una tarjeta de aplicación cuando hay apps", async () => {
    mockListApps.mockResolvedValue([
      {
        id: "app1",
        name: "App de prueba",
        version: "1.0.0",
        icon_path: null,
        appimage_path: "/home/u/Applications/app1.AppImage",
        desktop_path: "/home/u/.local/share/applications/quicklink-app1.desktop",
        script_path: "/home/u/.config/quicklink/bin/app1.sh",
      },
    ]);
    render(<App />);
    await waitFor(() =>
      expect(screen.getByText("App de prueba")).toBeInTheDocument()
    );
    expect(screen.getByText("1.0.0")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Abrir App de prueba/ })
    ).toBeInTheDocument();
  });
});
