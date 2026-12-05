import { t, type Lang } from "../lib/i18n";

type CategoryBarProps = {
  lang: Lang;
  categories: string[];
  selectedCategory: string | null;
  onSelect: (category: string | null) => void;
};

export function CategoryBar({
  lang,
  categories,
  selectedCategory,
  onSelect,
}: CategoryBarProps) {
  if (categories.length === 0) return null;

  return (
    <div className="category-bar">
      <button
        type="button"
        className={`category-chip ${!selectedCategory ? "active" : ""}`}
        onClick={() => onSelect(null)}
        aria-label={t(lang, "filtrar-todas")}
      >
        {t(lang, "todas")}
      </button>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          className={`category-chip ${selectedCategory === category ? "active" : ""}`}
          onClick={() => onSelect(selectedCategory === category ? null : category)}
          aria-label={t(lang, "filtrar-categoria", { categoria: category })}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
