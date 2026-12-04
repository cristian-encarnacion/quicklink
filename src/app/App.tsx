import { useEffect, useRef, useState } from "react";
import {
  getStoreStatus,
  importApp,
  listApps,
  openApp,
  pickAppImage,
  pickIcon,
  updateApp,
  updateAppCategories,
  updateAppVersion,
  deleteApp,
  confirmAction,
  type AppEntry,
} from "../lib/ipc";
import { TitleBar } from "./TitleBar";
import { useWindowFocus } from "./useWindowFocus";
import "./app.css";

type EditState = {
  id: string;
  name: string;
  categorias: string[];
  version_historial: string[];
  iconAction: "keep" | "reset" | "set";
  iconSourcePath: string | null;
};

export function App() {
  const focused = useWindowFocus();
  const [warning, setWarning] = useState<string | null>(null);
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoriasInput, setCategoriasInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const editReturnFocusRef = useRef<HTMLElement | null>(null);

  const load = async () => {
    try {
      const [status, items] = await Promise.all([getStoreStatus(), listApps()]);
      setWarning(status.warning);
      setApps(items);
    } catch (e) {
      setError(typeof e === "string" ? e : "No se pudo cargar la información.");
    }
  };

  const allCategorias = Array.from(
    new Set(apps.flatMap((app) => app.categorias).filter(Boolean))
  ).sort();

  const filteredApps = apps.filter((app) => {
    const term = search.toLowerCase();
    const matchesSearch =
      app.name.toLowerCase().includes(term) ||
      (app.version?.toLowerCase().includes(term) ?? false) ||
      app.categorias.some((c) => c.toLowerCase().includes(term));
    const matchesCategory =
      !selectedCategory || app.categorias.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    void load();
  }, []);

  const handleOpen = async (id: string) => {
    setError(null);
    setOpeningId(id);
    try {
      await openApp(id);
    } catch (e) {
      setError(typeof e === "string" ? e : "No se pudo abrir la aplicación.");
    } finally {
      setOpeningId(null);
    }
  };

  const handleImport = async () => {
    setError(null);
    try {
      const path = await pickAppImage();
      if (!path) return;
      setImporting(true);
      await importApp(path);
      await load();
    } catch (e) {
      setError(typeof e === "string" ? e : "No se pudo importar la aplicación.");
    } finally {
      setImporting(false);
    }
  };

  const handleUpdateVersion = async (id: string) => {
    setError(null);
    try {
      const path = await pickAppImage();
      if (!path) return;
      setUpdatingId(id);
      await updateAppVersion(id, path);
      await load();
    } catch (e) {
      setError(typeof e === "string" ? e : "No se pudo actualizar la versión.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (app: AppEntry) => {
    setError(null);
    const confirmed = await confirmAction(
      `¿Eliminar "${app.name}"? Se borrarán los archivos administrados.`,
      "Eliminar aplicación",
    );
    if (!confirmed) return;
    setDeletingId(app.id);
    try {
      await deleteApp(app.id);
      await load();
    } catch (e) {
      setError(typeof e === "string" ? e : "No se pudo eliminar la aplicación.");
    } finally {
      setDeletingId(null);
    }
  };

  const openEdit = (app: AppEntry, trigger: HTMLElement) => {
    setError(null);
    editReturnFocusRef.current = trigger;
    setEditing({
      id: app.id,
      name: app.name,
      categorias: app.categorias,
      version_historial: app.version_historial,
      iconAction: "keep",
      iconSourcePath: null,
    });
    setCategoriasInput(app.categorias.join(", "));
  };

  useEffect(() => {
    if (editing) {
      nameInputRef.current?.focus();
    } else {
      editReturnFocusRef.current?.focus();
    }
  }, [editing]);

  const saveEdit = async () => {
    if (!editing) return;
    setError(null);
    setSavingEdit(true);
    try {
      const categorias = categoriasInput
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);
      await updateAppCategories(editing.id, categorias);
      await updateApp(editing.id, editing.name, editing.iconAction, editing.iconSourcePath);
      setEditing(null);
      setCategoriasInput("");
      await load();
    } catch (e) {
      setError(typeof e === "string" ? e : "No se pudo guardar los cambios.");
    } finally {
      setSavingEdit(false);
    }
  };

  const chooseIcon = async () => {
    if (!editing) return;
    const path = await pickIcon();
    if (!path) return;
    setEditing({ ...editing, iconAction: "set", iconSourcePath: path });
  };

  return (
    <div className={focused ? "app-shell app-shell--focused" : "app-shell"}>
      <TitleBar />
      <main className="app-main">
        <div className="app-header">
          <h1 className="app-title">QuickLink</h1>
          <div className="header-actions">
            <div className="search-container">
              <input
                id="search-apps"
                className="field-input"
                placeholder="Buscar por nombre o versión"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Buscar aplicaciones"
              />
            </div>
            <button type="button" className="btn-primary" onClick={() => void handleImport()} disabled={importing}>
              {importing ? "Importando…" : "Importar"}
            </button>
          </div>
        </div>
        {warning ? (
          <p className="store-warning" role="status" aria-live="polite">
            {warning}
          </p>
        ) : null}
        {error ? (
          <p className="store-warning" role="alert">
            {error}
          </p>
        ) : null}
        {allCategorias.length > 0 ? (
          <div className="category-bar">
            <button
              type="button"
              className={`category-chip ${!selectedCategory ? "active" : ""}`}
              onClick={() => setSelectedCategory(null)}
              aria-label="Filtrar por todas las categorías"
            >
              Todas
            </button>
            {allCategorias.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() =>
                  setSelectedCategory(selectedCategory === cat ? null : cat)
                }
                aria-label={`Filtrar por ${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}
        {filteredApps.length === 0 ? (
          <p className="app-empty">
            No se encontraron aplicaciones{search ? ` con "${search}"` : ""}.
          </p>
        ) : (
          <ul className="app-list">
            {filteredApps.map((app) => (
              <li key={app.id} className="app-card">
                <div className="app-card-info">
                  <span className="app-card-name">{app.name}</span>
                  {app.version ? <span className="app-card-version">{app.version}</span> : null}
                  {app.categorias.length > 0 ? (
                    <span className="app-card-categories">
                      {app.categorias.map((c) => (
                        <span key={c} className="category-tag">
                          {c}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </div>
                <div className="app-card-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => void handleUpdateVersion(app.id)}
                    disabled={updatingId === app.id}
                    aria-label={`Actualizar versión de ${app.name}`}
                  >
                    {updatingId === app.id ? "Actualizando…" : "Actualizar"}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={(e) => openEdit(app, e.currentTarget)}
                    aria-label={`Editar ${app.name}`}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => void handleDelete(app)}
                    disabled={deletingId === app.id}
                    aria-label={`Eliminar ${app.name}`}
                  >
                    {deletingId === app.id ? "Eliminando…" : "Eliminar"}
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => void handleOpen(app.id)}
                    disabled={openingId === app.id}
                    aria-label={`Abrir ${app.name}`}
                  >
                    {openingId === app.id ? "Abriendo…" : "Abrir"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      {editing ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !savingEdit) setEditing(null);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-title">
            <h2 id="edit-title" className="modal-title">Editar aplicación</h2>
            <label className="field" htmlFor="edit-name">
              <span className="field-label">Nombre</span>
              <input
                id="edit-name"
                ref={nameInputRef}
                className="field-input"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </label>
            <div className="field">
              <label className="field-label" htmlFor="edit-categorias">
                Categorías
              </label>
              <input
                id="edit-categorias"
                className="field-input"
                value={categoriasInput}
                placeholder="trabajo, utilidad, entretenimiento"
                onChange={(e) => setCategoriasInput(e.target.value)}
              />
              <p className="field-hint" aria-live="polite">
                Separa las categorías con comas.
              </p>
            </div>
            {editing.version_historial.length > 0 ? (
              <div className="field">
                <span className="field-label">Historial de versiones</span>
                <div className="version-historial">
                  {editing.version_historial.map((v) => (
                    <span key={v} className="version-tag">
                      {v}
                    </span>
                  ))}
                </div>
                <p className="field-hint" aria-live="polite">
                  Versiones previamente instaladas. La versión actual no se
                  incluye en esta lista.
                </p>
              </div>
            ) : null}
            <div className="field">
              <span className="field-label" id="edit-icon-label">Ícono</span>
              <div className="icon-actions" aria-labelledby="edit-icon-label">
                <button type="button" className="btn-secondary" onClick={() => void chooseIcon()}>
                  Elegir ícono
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditing({ ...editing, iconAction: "reset", iconSourcePath: null })}
                >
                  Restablecer predeterminado
                </button>
              </div>
              <p className="field-hint" aria-live="polite">
                {editing.iconAction === "set" && editing.iconSourcePath
                  ? `Seleccionado: ${editing.iconSourcePath}`
                  : editing.iconAction === "reset"
                    ? "Se restablecerá al ícono predeterminado al guardar."
                    : "Sin cambios en el ícono."}
              </p>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)} disabled={savingEdit}>
                Cancelar
              </button>
              <button type="button" className="btn-primary" onClick={() => void saveEdit()} disabled={savingEdit}>
                {savingEdit ? "Guardando…" : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
