import { useCallback, useEffect, useRef, useState } from "react";
import type { AppEntry } from "../lib/ipc";
import { t, type Lang } from "../lib/i18n";
import {
  categoryExists,
  collectCategories,
  filterApps,
} from "../domains/apps/filterApps";
import type { EditState } from "../domains/apps/types";
import type { ToastTone } from "../shell/ToastNotificacion";
import { tauriQuickLinkGateway, type QuickLinkGateway } from "./ports";

function hasTauriBridge(): boolean {
  return (
    typeof window !== "undefined" &&
    ("__TAURI_INTERNALS__" in window || "__TAURI__" in window)
  );
}

export function useAppCatalog(
  lang: Lang,
  showToast: (tone: ToastTone, message: string, options?: { persist?: boolean }) => void,
  gateway: QuickLinkGateway = tauriQuickLinkGateway,
) {
  const [warning, setWarning] = useState<string | null>(null);
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importingFile, setImportingFile] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newCategoryValue, setNewCategoryValue] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState("");
  const [userCategories, setUserCategories] = useState<string[]>([]);
  const editReturnFocusRef = useRef<HTMLElement | null>(null);

  const load = useCallback(async () => {
    try {
      const [status, items, categories] = await Promise.all([
        gateway.getStoreStatus(),
        gateway.listApps(),
        gateway.listCategories(),
      ]);
      setWarning(status.warning);
      setApps(items);
      setUserCategories(categories);
    } catch {
      if (hasTauriBridge() || import.meta.env.MODE === "test") {
        setError(t(lang, "error-cargar"));
      }
    }
  }, [gateway, lang]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!editing) {
      editReturnFocusRef.current?.focus({ preventScroll: true });
    }
  }, [editing]);

  const allCategories = collectCategories(apps, userCategories);
  const filteredApps = filterApps(apps, selectedCategory, searchQuery);
  const canCreateCategory =
    newCategoryValue.trim().length > 0 &&
    !categoryExists(allCategories, newCategoryValue);
  const trimmedEditingCategory = editingCategoryValue.trim();
  const canSaveEditCategory =
    editingCategory !== null &&
    trimmedEditingCategory.length > 0 &&
    trimmedEditingCategory !== editingCategory.trim() &&
    (!categoryExists(allCategories, trimmedEditingCategory) ||
      trimmedEditingCategory.toLowerCase() === editingCategory.trim().toLowerCase());

  const handleOpen = async (id: string) => {
    setError(null);
    setOpeningId(id);
    try {
      await gateway.openApp(id);
    } catch {
      const msg = t(lang, "error-abrir");
      setError(msg);
      showToast("danger", msg);
    } finally {
      setOpeningId(null);
    }
  };

  const handleImport = async () => {
    setError(null);
    try {
      const path = await gateway.pickAppImage();
      if (!path) return;
      const fileName = path.split(/[\\/]/).pop() || path;
      setImporting(true);
      setImportingFile(fileName);
      showToast("info", t(lang, "toast-importando", { file: fileName }), { persist: true });
      await gateway.importApp(path);
      await load();
      showToast("ok", t(lang, "toast-importado"));
    } catch {
      const msg = t(lang, "error-importar");
      setError(msg);
      showToast("danger", msg);
    } finally {
      setImporting(false);
      setImportingFile(null);
    }
  };

  const handleUpdateVersion = async (id: string) => {
    setError(null);
    try {
      const path = await gateway.pickAppImage();
      if (!path) return;
      setUpdatingId(id);
      await gateway.updateAppVersion(id, path);
      await load();
      showToast("ok", t(lang, "toast-actualizado"));
    } catch {
      const msg = t(lang, "error-actualizar-version");
      setError(msg);
      showToast("danger", msg);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (app: AppEntry) => {
    setError(null);
    const confirmed = await gateway.confirmAction(
      t(lang, "confirm-eliminar", { app: app.name }),
      t(lang, "confirm-eliminar-titulo"),
    );
    if (!confirmed) return;
    setDeletingId(app.id);
    try {
      await gateway.deleteApp(app.id);
      await load();
      showToast("ok", t(lang, "toast-eliminado"));
    } catch {
      const msg = t(lang, "error-eliminar");
      setError(msg);
      showToast("danger", msg);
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
      version_historial: app.version_historial ?? [],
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
      await gateway.updateAppCategories(editing.id, editing.categorias);
      await gateway.updateApp(
        editing.id,
        editing.name,
        editing.iconAction,
        editing.iconSourcePath,
      );
      setEditing(null);
      await load();
      showToast("ok", t(lang, "toast-guardado"));
    } catch {
      const msg = t(lang, "error-guardar");
      setError(msg);
      showToast("danger", msg);
    } finally {
      setSavingEdit(false);
    }
  };

  const chooseIcon = async () => {
    if (!editing) return;
    const path = await gateway.pickIcon();
    if (!path) return;
    setEditing({ ...editing, iconAction: "set", iconSourcePath: path });
  };

  const handleCloseCategoryModal = () => {
    setShowCategoryModal(false);
    setNewCategoryValue("");
  };

  const handleCreateCategoryFromModal = async () => {
    const value = newCategoryValue.trim();
    if (!value || categoryExists(allCategories, value)) {
      setNewCategoryValue("");
      return;
    }
    try {
      const categories = await gateway.addCategory(value);
      setUserCategories(categories);
      setNewCategoryValue("");
      setShowCategoryModal(false);
      showToast("ok", t(lang, "toast-categoria-creada"));
    } catch {
      const msg = t(lang, "error-crear-categoria");
      setError(msg);
      showToast("danger", msg);
    }
  };

  const openEditCategory = (category: string) => {
    setError(null);
    setEditingCategory(category);
    setEditingCategoryValue(category);
  };

  const handleCloseEditCategoryModal = () => {
    setEditingCategory(null);
    setEditingCategoryValue("");
  };

  const handleSaveEditCategory = async () => {
    if (!editingCategory || !canSaveEditCategory) return;
    const nextName = editingCategoryValue.trim();
    const previousName = editingCategory;
    setError(null);
    try {
      const categories = await gateway.renameCategory(previousName, nextName);
      setUserCategories(categories);
      if (selectedCategory === previousName) {
        setSelectedCategory(nextName);
      }
      setEditingCategory(null);
      setEditingCategoryValue("");
      await load();
      showToast("ok", t(lang, "toast-categoria-actualizada"));
    } catch {
      const msg = t(lang, "error-editar-categoria");
      setError(msg);
      showToast("danger", msg);
    }
  };

  const handleDeleteCategory = async (category: string) => {
    setError(null);
    const confirmed = await gateway.confirmAction(
      t(lang, "confirm-eliminar-categoria", { categoria: category }),
      t(lang, "confirm-eliminar-categoria-titulo"),
    );
    if (!confirmed) return;
    try {
      const categories = await gateway.deleteCategory(category);
      setUserCategories(categories);
      if (selectedCategory === category) {
        setSelectedCategory(null);
      }
      await load();
      showToast("ok", t(lang, "toast-categoria-eliminada"));
    } catch {
      const msg = t(lang, "error-eliminar-categoria");
      setError(msg);
      showToast("danger", msg);
    }
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSearchQuery("");
  };

  return {
    warning,
    error,
    apps,
    filteredApps,
    allCategories,
    selectedCategory,
    searchQuery,
    importing,
    importingFile,
    openingId,
    updatingId,
    deletingId,
    editing,
    savingEdit,
    showCategoryModal,
    newCategoryValue,
    canCreateCategory,
    editingCategory,
    editingCategoryValue,
    canSaveEditCategory,
    setSelectedCategory,
    setSearchQuery,
    setEditing,
    setShowCategoryModal,
    setNewCategoryValue,
    setEditingCategoryValue,
    handleOpen,
    handleImport,
    handleUpdateVersion,
    handleDelete,
    openEdit,
    saveEdit,
    chooseIcon,
    handleCloseCategoryModal,
    handleCreateCategoryFromModal,
    openEditCategory,
    handleCloseEditCategoryModal,
    handleSaveEditCategory,
    handleDeleteCategory,
    clearFilters,
  };
}
