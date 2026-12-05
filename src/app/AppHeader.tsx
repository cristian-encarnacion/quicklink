import { t, type Lang } from "../lib/i18n";

type AppHeaderProps = {
  lang: Lang;
  search: string;
  importing: boolean;
  onSearchChange: (value: string) => void;
  onImport: () => void;
  onCreateCategory: () => void;
};

export function AppHeader({
  lang,
  search,
  importing,
  onSearchChange,
  onImport,
  onCreateCategory,
}: AppHeaderProps) {
  return (
    <div className="app-header">
      <h1 className="app-title">QuickLink</h1>
      <div className="header-actions">
        <div className="search-container">
          <input
            id="search-apps"
            className="field-input"
            placeholder={t(lang, "buscar-placeholder")}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label={t(lang, "buscar-aria")}
          />
        </div>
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
