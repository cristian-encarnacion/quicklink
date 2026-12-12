import {
  AlertTriangle,
  ArrowUpCircle,
  Loader2,
  Package,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import type { AppEntry } from "../../lib/ipc";
import { t, type Lang } from "../../lib/i18n";
import { IslaCabecera } from "../../shell/IslaCabecera";
import { IslaPanel } from "../../shell/IslaPanel";

type AppListIslandProps = {
  lang: Lang;
  apps: AppEntry[];
  totalAppsCount: number;
  selectedCategory: string | null;
  searchQuery: string;
  warning: string | null;
  error: string | null;
  importingFile: string | null;
  openingId: string | null;
  updatingId: string | null;
  deletingId: string | null;
  onOpen: (id: string) => void;
  onUpdateVersion: (id: string) => void;
  onEdit: (app: AppEntry, trigger: HTMLElement) => void;
  onDelete: (app: AppEntry) => void;
  onClearFilters: () => void;
};

export function AppListIsland({
  lang,
  apps,
  totalAppsCount,
  selectedCategory,
  searchQuery,
  warning,
  error,
  importingFile,
  openingId,
  updatingId,
  deletingId,
  onOpen,
  onUpdateVersion,
  onEdit,
  onDelete,
  onClearFilters,
}: AppListIslandProps) {
  const countLabel =
    apps.length === 1
      ? t(lang, "subtitulo-app-singular")
      : t(lang, "subtitulo-apps", { count: String(apps.length) });

  const headerTitle = selectedCategory ?? t(lang, "titulo-aplicaciones");
  const hasActiveFilter = Boolean(selectedCategory || searchQuery.trim().length > 0);

  return (
    <IslaPanel className="flex-1 min-w-0">
      <IslaCabecera title={headerTitle} subtitle={countLabel} />

      {warning ? (
        <div
          className="mx-4 mt-3 flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--warn)] bg-[var(--warn-soft)] px-3 py-2 text-[13px] text-[var(--fg)]"
          role="status"
          aria-live="polite"
        >
          <AlertTriangle className="w-4 h-4 text-[var(--warn)] shrink-0" aria-hidden="true" />
          <span>{warning}</span>
        </div>
      ) : null}

      {error ? (
        <div
          className="mx-4 mt-3 flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--fg)]"
          role="alert"
        >
          <AlertTriangle className="w-4 h-4 text-[var(--danger)] shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {importingFile ? (
        <div
          className="mx-4 mt-3 flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--accent)] bg-[var(--accent-soft)]/50 px-3 py-2 text-[13px] text-[var(--fg)]"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin shrink-0" aria-hidden="true" />
          <span className="truncate">{t(lang, "importando-detalle", { file: importingFile })}</span>
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto overflow-x-auto min-h-0">
        {apps.length === 0 ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)]">
              <Package className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[var(--fg)] m-0">
              {totalAppsCount > 0 && hasActiveFilter
                ? t(lang, "no-apps-filtro")
                : t(lang, "no-apps")}
            </p>
            <p className="mt-1.5 max-w-md text-[13px] text-[var(--muted)] m-0">
              {t(lang, "no-apps-hint")}
            </p>
            {totalAppsCount > 0 && hasActiveFilter ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-4 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-2)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
              >
                {t(lang, "limpiar-filtro")}
              </button>
            ) : null}
          </div>
        ) : (
          <table className="w-full border-collapse table-fixed">
            <colgroup>
              <col />
              <col className="w-36" />
              <col className="w-28" />
              <col className="w-[368px]" />
            </colgroup>
            <thead className="sticky top-0 z-10 bg-[var(--surface)] border-b border-[var(--line-strong)]">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-2.5 text-left text-xs font-semibold text-[var(--muted)]"
                >
                  {t(lang, "columna-aplicacion")}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-left text-xs font-semibold text-[var(--muted)]"
                >
                  {t(lang, "columna-categoria")}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-right text-xs font-semibold text-[var(--muted)]"
                >
                  {t(lang, "columna-version")}
                </th>
                <th
                  scope="col"
                  className="px-4 py-2.5 text-right text-xs font-semibold text-[var(--muted)]"
                >
                  {t(lang, "columna-acciones")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {apps.map((app) => {
                const categoryLabel =
                  app.categorias.length > 0 ? app.categorias[0] : t(lang, "sin-categoria");
                return (
                  <tr
                    key={app.id}
                    className="hover:bg-[var(--surface-2)] transition-colors duration-150"
                  >
                    <td className="px-4 py-2.5 align-middle">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--accent)]">
                          <Package className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[var(--fg)] truncate">
                            {app.name}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--muted)] truncate">
                            {app.id}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-2.5 align-middle text-[12px] text-[var(--muted)] truncate">
                      {categoryLabel}
                    </td>

                    <td className="px-3 py-2.5 align-middle text-right text-[12px] font-mono text-[var(--fg-code)] dm-tabular truncate">
                      {app.version ?? "-"}
                    </td>

                    <td className="px-4 py-2.5 align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateVersion(app.id)}
                          disabled={updatingId === app.id}
                          aria-label={t(lang, "actualizar-version", { app: app.name })}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-2)] disabled:opacity-50 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
                          <span>
                            {updatingId === app.id ? t(lang, "actualizando") : t(lang, "actualizar")}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={(event) => onEdit(app, event.currentTarget)}
                          aria-label={t(lang, "editar-app", { app: app.name })}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-2)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
                          <span>{t(lang, "editar")}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(app)}
                          disabled={deletingId === app.id}
                          aria-label={t(lang, "eliminar-app", { app: app.name })}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--muted)] whitespace-nowrap shrink-0 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] hover:border-[var(--danger)]/40 disabled:opacity-50 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {deletingId === app.id ? t(lang, "eliminando") : t(lang, "eliminar")}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpen(app.id)}
                          disabled={openingId === app.id}
                          aria-label={t(lang, "abrir-app", { app: app.name })}
                          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--accent-strong)] px-3 py-1.5 text-[12px] font-semibold text-[var(--on-accent)] whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-50 transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
                        >
                          <Play className="w-3 h-3" aria-hidden="true" />
                          <span>{openingId === app.id ? t(lang, "abriendo") : t(lang, "abrir")}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </IslaPanel>
  );
}
