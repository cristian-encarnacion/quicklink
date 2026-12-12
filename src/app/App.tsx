import { useQuickLinkApp } from "../application/useQuickLinkApp";
import { AppListIsland } from "../domains/apps/AppListIsland";
import { EditAppModal } from "../domains/apps/EditAppModal";
import { CreateCategoryModal } from "../domains/categories/CreateCategoryModal";
import { EditCategoryModal } from "../domains/categories/EditCategoryModal";
import { ToolStripeCategories } from "../domains/categories/ToolStripeCategories";
import { Rail } from "../shell/Rail";
import { ToastNotificacion } from "../shell/ToastNotificacion";
import { TopBar } from "../shell/TopBar";

export function App() {
  const app = useQuickLinkApp();

  return (
    <div className="h-screen w-screen overflow-hidden bg-[var(--bg)] text-[var(--fg)] flex flex-col">
      <TopBar
        lang={app.lang}
        theme={app.theme}
        searchQuery={app.searchQuery}
        onToggleTheme={app.toggleTheme}
        onToggleLang={app.toggleLang}
        onSearchChange={app.setSearchQuery}
      />

      <div className="flex-1 min-h-0 flex gap-[var(--island-gap)] px-2 pb-2">
        <Rail
          lang={app.lang}
          theme={app.theme}
          importing={app.importing}
          onShowLibrary={app.clearFilters}
          onImportPackage={() => void app.handleImport()}
          onToggleTheme={app.toggleTheme}
        />

        <ToolStripeCategories
          lang={app.lang}
          apps={app.apps}
          categories={app.allCategories}
          selectedCategory={app.selectedCategory}
          onSelect={app.setSelectedCategory}
          onCreateCategory={() => app.setShowCategoryModal(true)}
          onEditCategory={app.openEditCategory}
          onDeleteCategory={(category) => void app.handleDeleteCategory(category)}
        />

        <main className="flex-1 min-w-0 min-h-0 flex">
          <AppListIsland
            lang={app.lang}
            apps={app.filteredApps}
            totalAppsCount={app.apps.length}
            selectedCategory={app.selectedCategory}
            searchQuery={app.searchQuery}
            warning={app.warning}
            error={app.error}
            importingFile={app.importingFile}
            openingId={app.openingId}
            updatingId={app.updatingId}
            deletingId={app.deletingId}
            onOpen={(id) => void app.handleOpen(id)}
            onUpdateVersion={(id) => void app.handleUpdateVersion(id)}
            onEdit={app.openEdit}
            onDelete={(entry) => void app.handleDelete(entry)}
            onClearFilters={app.clearFilters}
          />
        </main>
      </div>

      {app.editing ? (
        <EditAppModal
          lang={app.lang}
          editing={app.editing}
          categories={app.allCategories}
          saving={app.savingEdit}
          onChange={app.setEditing}
          onCancel={() => app.setEditing(null)}
          onSave={() => void app.saveEdit()}
          onChooseIcon={() => void app.chooseIcon()}
        />
      ) : null}

      {app.showCategoryModal ? (
        <CreateCategoryModal
          lang={app.lang}
          value={app.newCategoryValue}
          canCreate={app.canCreateCategory}
          onChangeValue={app.setNewCategoryValue}
          onCreate={() => void app.handleCreateCategoryFromModal()}
          onClose={app.handleCloseCategoryModal}
        />
      ) : null}

      {app.editingCategory !== null ? (
        <EditCategoryModal
          lang={app.lang}
          value={app.editingCategoryValue}
          canSave={app.canSaveEditCategory}
          onChangeValue={app.setEditingCategoryValue}
          onSave={() => void app.handleSaveEditCategory()}
          onClose={app.handleCloseEditCategoryModal}
        />
      ) : null}

      <ToastNotificacion toast={app.toast} onDismiss={app.dismissToast} />
    </div>
  );
}
