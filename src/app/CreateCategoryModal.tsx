import { useEffect, useRef } from "react";
import { t, type Lang } from "../lib/i18n";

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
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-category-title"
      >
        <h2 id="create-category-title" className="modal-title">
          {t(lang, "crear-categoria")}
        </h2>
        <div className="field">
          <label className="field-label" htmlFor="create-category-input">
            {t(lang, "nombre-categoria")}
          </label>
          <input
            id="create-category-input"
            ref={inputRef}
            className="field-input"
            value={value}
            placeholder={t(lang, "nueva-categoria-placeholder")}
            onChange={(event) => onChangeValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && canCreate) onCreate();
            }}
          />
          <p className="field-hint" aria-live="polite">
            {t(lang, "categorias-hint")}
          </p>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {t(lang, "cancelar")}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onCreate}
            disabled={!canCreate}
          >
            {t(lang, "crear")}
          </button>
        </div>
      </div>
    </div>
  );
}
