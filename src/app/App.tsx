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
import { t, type Lang } from "../lib/i18n";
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
  const [lang, setLang] = useState<Lang>("es");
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
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [newCategoryValue, setNewCategoryValue] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [userCategories, setUserCategories] = useState<string[]>([]);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const editReturnFocusRef = useRef<HTMLElement | null>(null);

  const load = async () => {
    try {
      const [status, items] = await Promise.all([getStoreStatus(), listApps()]);
      setWarning(status.warning);
      setApps(items);
    } catch (e) {
      setError(t(lang, "error-cargar"));
    }
  };

  const allCategorias = Array.from(
    new Set([...apps.flatMap((app) => app.categorias), ...userCategories].filter(Boolean))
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
      setError(t(lang, "error-abrir"));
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
      setError(t(lang, "error-importar"));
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
      setError(t(lang, "error-actualizar-version"));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (app: AppEntry) => {
    setError(null);
    const confirmed = await confirmAction(
      t(lang, "confirm-eliminar", { app: app.name }),
      t(lang, "confirm-eliminar-titulo"),
    );
    if (!confirmed) return;
    setDeletingId(app.id);
    try {
      await deleteApp(app.id);
      await load();
    } catch (e) {
      setError(t(lang, "error-eliminar"));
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
    setCreatingCategory(false);
    setNewCategoryValue("");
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
      await updateAppCategories(editing.id, editing.categorias);
      await updateApp(editing.id, editing.name, editing.iconAction, editing.iconSourcePath);
      setEditing(null);
      setCreatingCategory(false);
      setNewCategoryValue("");
      await load();
    } catch (e) {
      setError(t(lang, "error-guardar"));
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

  const handleSelectCategory = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!editing) return;
    const val = e.target.value;
    if (!val || editing.categorias.includes(val)) return;
    setEditing({ ...editing, categorias: [...editing.categorias, val] });
  };

  const handleCreateCategory = () => {
    if (!editing) return;
    const val = newCategoryValue.trim();
    if (!val || editing.categorias.includes(val)) {
      setNewCategoryValue("");
      return;
    }
    setEditing({ ...editing, categorias: [...editing.categorias, val] });
    setNewCategoryValue("");
    setCreatingCategory(false);
  };

  const handleToggleCreate = () => {
    setCreatingCategory((prev) => !prev);
    if (!creatingCategory) setNewCategoryValue("");
  };

  const handleOpenCategoryModal = () => {
    setShowCategoryModal(true);
  };

  const handleCloseCategoryModal = () => {
    setShowCategoryModal(false);
    setNewCategoryValue("");
  };

  const handleCreateCategoryFromModal = () => {
    const val = newCategoryValue.trim();
    if (!val || userCategories.includes(val)) {
      setNewCategoryValue("");
      return;
    }
    setUserCategories([...userCategories, val]);
    setNewCategoryValue("");
    setShowCategoryModal(false);
  };

  return (
    <div className={focused ? "app-shell app-shell--focused" : "app-shell"}>
      <TitleBar lang={lang} setLang={setLang} />
      <main className="app-main">
        <div className="app-header">
          <h1 className="app-title">QuickLink</h1>
          <div className="header-actions">
            <div className="search-container">
              <input
                id="search-apps"
                className="field-input"
                placeholder={t(lang, "buscar-placeholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t(lang, "buscar-aria")}
              />
            </div>
            <button type="button" className="btn-primary" onClick={() => void handleImport()} disabled={importing}>
              {importing ? t(lang, "importando") : t(lang, "importar")}
            </button>
            <button type="button" className="btn-secondary" onClick={handleOpenCategoryModal}>
              {t(lang, "crear-categoria")}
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
              aria-label={t(lang, "filtrar-todas")}
            >
              {t(lang, "todas")}
            </button>
            {allCategorias.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() =>
                  setSelectedCategory(selectedCategory === cat ? null : cat)
                }
                aria-label={t(lang, "filtrar-categoria", { categoria: cat })}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}
        {filteredApps.length === 0 ? (
          <p className="app-empty">
            {search
              ? t(lang, "no-results", { busqueda: search })
              : t(lang, "no-apps")}
          </p>
        ) : (
          <ul className="app-list">
            {filteredApps.map((app) => (
              <li key={app.id} className="app-card">
                <div className="app-card-info">
                  <span className="app-card-name">{app.name}</span>
                  {app.categorias.length > 0 ? (
                    <span className="app-card-category"> | {app.categorias[0]}</span>
                  ) : null}
                  {app.version ? <span className="app-card-version">{app.version}</span> : null}
                </div>
                <div className="app-card-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => void handleUpdateVersion(app.id)}
                    disabled={updatingId === app.id}
                    aria-label={t(lang, "actualizar-version", { app: app.name })}
                  >
                    {updatingId === app.id ? t(lang, "actualizando") : t(lang, "actualizar")}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={(e) => openEdit(app, e.currentTarget)}
                    aria-label={t(lang, "editar-app", { app: app.name })}
                  >
                    {t(lang, "editar")}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => void handleDelete(app)}
                    disabled={deletingId === app.id}
                    aria-label={t(lang, "eliminar-app", { app: app.name })}
                  >
                    {deletingId === app.id ? t(lang, "eliminando") : t(lang, "eliminar")}
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => void handleOpen(app.id)}
                    disabled={openingId === app.id}
                    aria-label={t(lang, "abrir-app", { app: app.name })}
                  >
                    {openingId === app.id ? t(lang, "abriendo") : t(lang, "abrir")}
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
            <h2 id="edit-title" className="modal-title">{t(lang, "editar-aplicacion")}</h2>
            <label className="field" htmlFor="edit-name">
              <span className="field-label">{t(lang, "nombre")}</span>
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
                {t(lang, "categorias")}
              </label>
              <div className="categoria-selector">
                {creatingCategory ? (
                  <input
                    id="edit-nueva-categoria"
                    className="field-input"
                    value={newCategoryValue}
                    placeholder={t(lang, "nueva-categoria-placeholder")}
                    onChange={(e) => setNewCategoryValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateCategory();
                    }}
                  />
                ) : (
                  <select
                    id="edit-categorias"
                    className="field-input"
                    value=""
                    onChange={handleSelectCategory}
                  >
                    <option value="">{t(lang, "seleccionar-categoria")}</option>
                    {allCategorias.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                )}
                <div className="categoria-actions">
                  {creatingCategory ? (
                    <>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={handleCreateCategory}
                        disabled={!newCategoryValue.trim()}
                      >
                        {t(lang, "crear")}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={handleToggleCreate}
                      >
                        {t(lang, "cancelar")}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleToggleCreate}
                    >
                      {t(lang, "crear-categoria")}
                    </button>
                  )}
                </div>
              </div>
              <p className="field-hint" aria-live="polite">
                {t(lang, "categorias-hint")}
              </p>
            </div>
            {editing.version_historial.length > 0 ? (
              <div className="field">
                <span className="field-label">{t(lang, "version-historial")}</span>
                <div className="version-historial">
                  {editing.version_historial.map((v) => (
                    <span key={v} className="version-tag">
                      {v}
                    </span>
                  ))}
                </div>
                <p className="field-hint" aria-live="polite">
                  {t(lang, "version-historial-hint")}
                </p>
              </div>
            ) : null}
            <div className="field">
              <span className="field-label" id="edit-icon-label">{t(lang, "icono")}</span>
              <div className="icon-actions" aria-labelledby="edit-icon-label">
                <button type="button" className="btn-secondary" onClick={() => void chooseIcon()}>
                  {t(lang, "elegir-icono")}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditing({ ...editing, iconAction: "reset", iconSourcePath: null })}
                >
                  {t(lang, "restablecer-predeterminado")}
                </button>
              </div>
              <p className="field-hint" aria-live="polite">
                {editing.iconAction === "set" && editing.iconSourcePath
                  ? t(lang, "seleccionado", { path: editing.iconSourcePath })
                  : editing.iconAction === "reset"
                    ? t(lang, "restablecer-al-guardar")
                    : t(lang, "sin-cambios-icono")}
              </p>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)} disabled={savingEdit}>
                {t(lang, "cancelar")}
              </button>
              <button type="button" className="btn-primary" onClick={() => void saveEdit()} disabled={savingEdit}>
                {savingEdit ? t(lang, "guardando") : t(lang, "guardar")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showCategoryModal ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onKeyDown={(e) => {
            if (e.key === "Escape") handleCloseCategoryModal();
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="create-category-title">
            <h2 id="create-category-title" className="modal-title">{t(lang, "crear-categoria")}</h2>
            <div className="field">
              <label className="field-label" htmlFor="create-category-input">
                {t(lang, "nombre-categoria")}
              </label>
              <input
                id="create-category-input"
                className="field-input"
                value={newCategoryValue}
                placeholder={t(lang, "nueva-categoria-placeholder")}
                onChange={(e) => setNewCategoryValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateCategoryFromModal();
                }}
                autoFocus
              />
              <p className="field-hint" aria-live="polite">
                {t(lang, "categorias-hint")}
              </p>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={handleCloseCategoryModal}>
                {t(lang, "cancelar")}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleCreateCategoryFromModal}
                disabled={!newCategoryValue.trim() || userCategories.includes(newCategoryValue.trim())}
              >
                {t(lang, "crear")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
