import { t, type Lang } from "../lib/i18n";

type AppHeaderProps = {
  lang: Lang;
  importing: boolean;
  onImport: () => void;
  onCreateCategory: () => void;
};

export function AppHeader({
  lang,
  importing,
  onImport,
  onCreateCategory,
}: AppHeaderProps) {
  return (
    <div className="app-header">
      <h1 className="app-title">QuickLink</h1>
      <div className="header-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={onImport}
          disabled={importing}
        >
          {importing ? t(lang, "importando") : t(lang, "importar")}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onCreateCategory}
        >
          {t(lang, "crear-categoria")}
        </button>
      </div>
    </div>
  );
}
