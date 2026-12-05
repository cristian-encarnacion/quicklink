import { useEffect, useRef, useState } from "react";
import {
  addCategory,
  getStoreStatus,
  importApp,
  listApps,
  listCategories,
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
import { AppHeader } from "./AppHeader";
import { AppList } from "./AppList";
import { CategoryBar } from "./CategoryBar";
import { CreateCategoryModal } from "./CreateCategoryModal";
import { EditAppModal } from "./EditAppModal";
import { categoryExists, collectCategories, filterApps } from "./filterApps";
import { TitleBar } from "./TitleBar";
import { useWindowFocus } from "./useWindowFocus";
import type { EditState } from "./types";
import "./app.css";

export function App() {
  const focused = useWindowFocus();
  const savedLang = localStorage.getItem("quicklink-lang");
  const initialLang: Lang = savedLang === "es" || savedLang === "en" ? savedLang : "es";
  const [lang, setLang] = useState<Lang>(initialLang);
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
  const [newCategoryValue, setNewCategoryValue] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [userCategories, setUserCategories] = useState<string[]>([]);
  const editReturnFocusRef = useRef<HTMLElement | null>(null);

  const load = async () => {
    try {
      const [status, items, categories] = await Promise.all([
        getStoreStatus(),
        listApps(),
        listCategories(),
      ]);
      setWarning(status.warning);
      setApps(items);
      setUserCategories(categories);
    } catch {
      setError(t(lang, "error-cargar"));
    }
  };

  const allCategorias = collectCategories(apps, userCategories);
  const filteredApps = filterApps(apps, search, selectedCategory);
  const canCreateCategory =
    newCategoryValue.trim().length > 0 &&
    !categoryExists(allCategorias, newCategoryValue);

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    localStorage.setItem("quicklink-lang", lang);
  }, [lang]);

  useEffect(() => {
    if (!editing) editReturnFocusRef.current?.focus();
  }, [editing]);

  const handleOpen = async (id: string) => {
    setError(null);
    setOpeningId(id);
    try {
      await openApp(id);
    } catch {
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
    } catch {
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
    } catch {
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
    } catch {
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
    setNewCategoryValue("");
  };

  const saveEdit = async () => {
    if (!editing) return;
    setError(null);
    setSavingEdit(true);
    try {
      await updateAppCategories(editing.id, editing.categorias);
      await updateApp(editing.id, editing.name, editing.iconAction, editing.iconSourcePath);
      setEditing(null);
      await load();
    } catch {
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

  const handleCloseCategoryModal = () => {
    setShowCategoryModal(false);
    setNewCategoryValue("");
  };

  const handleCreateCategoryFromModal = async () => {
    const value = newCategoryValue.trim();
    if (!value || categoryExists(allCategorias, value)) {
      setNewCategoryValue("");
      return;
    }
    try {
      const categories = await addCategory(value);
      setUserCategories(categories);
      setNewCategoryValue("");
      setShowCategoryModal(false);
    } catch {
      setError(t(lang, "error-crear-categoria"));
    }
  };

  return (
    <div className={focused ? "app-shell app-shell--focused" : "app-shell"}>
      <TitleBar lang={lang} setLang={setLang} />
      <main className="app-main">
        <AppHeader
          lang={lang}
          search={search}
          importing={importing}
          onSearchChange={setSearch}
          onImport={() => void handleImport()}
          onCreateCategory={() => setShowCategoryModal(true)}
        />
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
        <CategoryBar
          lang={lang}
          categories={allCategorias}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />
        <AppList
          lang={lang}
          apps={filteredApps}
          search={search}
          openingId={openingId}
          updatingId={updatingId}
          deletingId={deletingId}
          onOpen={(id) => void handleOpen(id)}
          onUpdateVersion={(id) => void handleUpdateVersion(id)}
          onEdit={openEdit}
          onDelete={(app) => void handleDelete(app)}
        />
      </main>

      {editing ? (
        <EditAppModal
          lang={lang}
          editing={editing}
          categories={allCategorias}
          saving={savingEdit}
          onChange={setEditing}
          onCancel={() => setEditing(null)}
          onSave={() => void saveEdit()}
          onChooseIcon={() => void chooseIcon()}
        />
      ) : null}

      {showCategoryModal ? (
        <CreateCategoryModal
          lang={lang}
          value={newCategoryValue}
          canCreate={canCreateCategory}
          onChangeValue={setNewCategoryValue}
          onCreate={() => void handleCreateCategoryFromModal()}
          onClose={handleCloseCategoryModal}
        />
      ) : null}
    </div>
  );
}
