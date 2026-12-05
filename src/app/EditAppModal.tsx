import { useEffect, useRef } from "react";
import { t, type Lang } from "../lib/i18n";
import type { EditState } from "./types";

type EditAppModalProps = {
  lang: Lang;
  editing: EditState;
  categories: string[];
  saving: boolean;
  onChange: (next: EditState) => void;
  onCancel: () => void;
  onSave: () => void;
  onChooseIcon: () => void;
};

export function EditAppModal({
  lang,
  editing,
  categories,
  saving,
  onChange,
  onCancel,
  onSave,
  onChooseIcon,
}: EditAppModalProps) {
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !saving) onCancel();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-title">
        <h2 id="edit-title" className="modal-title">
          {t(lang, "editar-aplicacion")}
        </h2>
        <label className="field" htmlFor="edit-name">
          <span className="field-label">{t(lang, "nombre")}</span>
          <input
            id="edit-name"
            ref={nameInputRef}
            className="field-input"
            value={editing.name}
            onChange={(event) => onChange({ ...editing, name: event.target.value })}
          />
        </label>
        <div className="field">
          <label className="field-label" htmlFor="edit-categorias">
            {t(lang, "categorias")}
          </label>
          <select
            id="edit-categorias"
            className="field-input categoria-selector-select"
            value={editing.categorias[0] || ""}
            onChange={(event) =>
              onChange({
                ...editing,
                categorias: event.target.value ? [event.target.value] : [],
              })
            }
          >
            <option value="">{t(lang, "seleccionar-categoria")}</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <p className="field-hint" aria-live="polite">
            {t(lang, "categorias-hint")}
          </p>
        </div>
        {editing.version_historial.length > 0 ? (
          <div className="field">
            <span className="field-label">{t(lang, "version-historial")}</span>
            <div className="version-historial">
              {editing.version_historial.map((version) => (
                <span key={version} className="version-tag">
                  {version}
                </span>
              ))}
            </div>
            <p className="field-hint" aria-live="polite">
              {t(lang, "version-historial-hint")}
            </p>
          </div>
        ) : null}
        <div className="field">
          <span className="field-label" id="edit-icon-label">
            {t(lang, "icono")}
          </span>
          <div className="icon-actions" aria-labelledby="edit-icon-label">
            <button type="button" className="btn-secondary" onClick={onChooseIcon}>
              {t(lang, "elegir-icono")}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                onChange({ ...editing, iconAction: "reset", iconSourcePath: null })
              }
            >
              {t(lang, "restablecer-predeterminado")}
            </button>
          </div>
          <p className="field-hint" aria-live="polite">
            {editing.iconAction === "set" && editing.iconSourcePath
              ? t(lang, "seleccionado", { path: editing.iconSourcePath })
              : editing.iconAction === "reset"
                ? t(lang, "restablecer-al-guardar")
                : t(lang, "sin-cambios-icono")}
          </p>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={saving}
          >
            {t(lang, "cancelar")}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? t(lang, "guardando") : t(lang, "guardar")}
          </button>
        </div>
      </div>
    </div>
  );
}
