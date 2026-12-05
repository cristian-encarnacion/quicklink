import type { AppEntry } from "../lib/ipc";
import { t, type Lang } from "../lib/i18n";

type AppListProps = {
  lang: Lang;
  apps: AppEntry[];
  search: string;
  openingId: string | null;
  updatingId: string | null;
  deletingId: string | null;
  onOpen: (id: string) => void;
  onUpdateVersion: (id: string) => void;
  onEdit: (app: AppEntry, trigger: HTMLElement) => void;
  onDelete: (app: AppEntry) => void;
};

export function AppList({
  lang,
  apps,
  search,
  openingId,
  updatingId,
  deletingId,
  onOpen,
  onUpdateVersion,
  onEdit,
  onDelete,
}: AppListProps) {
  if (apps.length === 0) {
    return (
      <p className="app-empty">
        {search ? t(lang, "no-results", { busqueda: search }) : t(lang, "no-apps")}
      </p>
    );
  }

  return (
    <ul className="app-list">
      {apps.map((app) => (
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
              onClick={() => onUpdateVersion(app.id)}
              disabled={updatingId === app.id}
              aria-label={t(lang, "actualizar-version", { app: app.name })}
            >
              {updatingId === app.id ? t(lang, "actualizando") : t(lang, "actualizar")}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={(event) => onEdit(app, event.currentTarget)}
              aria-label={t(lang, "editar-app", { app: app.name })}
            >
              {t(lang, "editar")}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onDelete(app)}
              disabled={deletingId === app.id}
              aria-label={t(lang, "eliminar-app", { app: app.name })}
            >
              {deletingId === app.id ? t(lang, "eliminando") : t(lang, "eliminar")}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpen(app.id)}
              disabled={openingId === app.id}
              aria-label={t(lang, "abrir-app", { app: app.name })}
            >
              {openingId === app.id ? t(lang, "abriendo") : t(lang, "abrir")}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
