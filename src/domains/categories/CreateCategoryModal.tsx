import { t, type Lang } from "../../lib/i18n";
import { ModalBase } from "../../shell/ModalBase";

type CreateCategoryModalProps = {
  lang: Lang;
  value: string;
  canCreate: boolean;
  onChangeValue: (value: string) => void;
  onCreate: () => void;
  onClose: () => void;
};

export function CreateCategoryModal({
  lang,
  value,
  canCreate,
  onChangeValue,
  onCreate,
  onClose,
}: CreateCategoryModalProps) {
  return (
    <ModalBase titleId="create-category-title" onClose={onClose}>
      <h2 id="create-category-title" className="text-base font-semibold text-[var(--fg)] m-0">
        {t(lang, "crear-categoria")}
      </h2>

      <div className="flex flex-col gap-1.5">
        <label
          className="text-xs font-semibold text-[var(--muted)]"
          htmlFor="create-category-input"
        >
          {t(lang, "nombre-categoria")}
        </label>
        <input
          id="create-category-input"
          className="rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--editor-bg)] px-3 py-2 text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          value={value}
          placeholder={t(lang, "nueva-categoria-placeholder")}
          onChange={(event) => onChangeValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && canCreate) onCreate();
          }}
        />
        <p className="m-0 text-[12px] text-[var(--muted)]" aria-live="polite">
          {t(lang, "categorias-hint")}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          className="rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-[13px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-3)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          onClick={onClose}
        >
          {t(lang, "cancelar")}
        </button>
        <button
          type="button"
          className="rounded-[var(--radius-md)] bg-[var(--accent-strong)] px-3.5 py-2 text-[13px] font-semibold text-[var(--on-accent)] whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-50 transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          onClick={onCreate}
          disabled={!canCreate}
        >
          {t(lang, "crear")}
        </button>
      </div>
    </ModalBase>
  );
}
