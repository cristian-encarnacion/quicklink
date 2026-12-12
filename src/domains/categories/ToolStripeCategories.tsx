import { Folder, FolderPlus, Layers, Pencil, Trash2 } from "lucide-react";
import type { AppEntry } from "../../lib/ipc";
import { t, type Lang } from "../../lib/i18n";

type ToolStripeCategoriesProps = {
  lang: Lang;
  apps: AppEntry[];
  categories: string[];
  selectedCategory: string | null;
  onSelect: (category: string | null) => void;
  onCreateCategory: () => void;
  onEditCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
};

export function ToolStripeCategories({
  lang,
  apps,
  categories,
  selectedCategory,
  onSelect,
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
}: ToolStripeCategoriesProps) {
  return (
    <aside
      className="dm-island w-[240px] lg:w-[264px] shrink-0 p-2.5 flex flex-col justify-between gap-3"
      aria-label={t(lang, "secciones-titulo")}
    >
      <div className="flex flex-col gap-1 min-h-0 overflow-y-auto">
        <div className="px-2 py-1.5 text-[11px] font-semibold text-[var(--muted)]">
          {t(lang, "secciones-titulo")}
        </div>

        <button
          type="button"
          onClick={() => onSelect(null)}
          aria-label={t(lang, "filtrar-todas")}
          className={`flex items-center justify-between gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none ${
            !selectedCategory
              ? "bg-[var(--accent-soft)] text-[var(--fg)]"
              : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Layers className="w-4 h-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span className="truncate">{t(lang, "todas")}</span>
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] dm-tabular">
            {apps.length}
          </span>
        </button>

        {categories.map((category) => {
          const count = apps.filter((a) => a.categorias.includes(category)).length;
          const active = selectedCategory === category;
          return (
            <div
              key={category}
              className={`group flex items-center gap-1 rounded-[var(--radius-md)] pr-1 transition-colors duration-150 ${
                active
                  ? "bg-[var(--accent-soft)] text-[var(--fg)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(active ? null : category)}
                aria-label={t(lang, "filtrar-categoria", { categoria: category })}
                className="flex-1 min-w-0 flex items-center justify-between gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-[13px] font-medium whitespace-nowrap focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Folder
                    className={`w-4 h-4 shrink-0 ${active ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{category}</span>
                </span>
                <span className="text-[11px] font-mono text-[var(--muted)] dm-tabular">
                  {count}
                </span>
              </button>

              <div className="flex items-center gap-0.5 shrink-0 opacity-65 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150">
                <button
                  type="button"
                  onClick={() => onEditCategory(category)}
                  aria-label={t(lang, "editar-categoria-nombre", { categoria: category })}
                  title={t(lang, "editar")}
                  className="rounded-[var(--radius-sm)] p-1 text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--fg)] whitespace-nowrap shrink-0 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(category)}
                  aria-label={t(lang, "eliminar-categoria-nombre", { categoria: category })}
                  title={t(lang, "eliminar")}
                  className="rounded-[var(--radius-sm)] p-1 text-[var(--muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] whitespace-nowrap shrink-0 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={onCreateCategory}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[13px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-2)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
        >
          <FolderPlus className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t(lang, "crear-categoria")}</span>
        </button>
      </div>
    </aside>
  );
}
