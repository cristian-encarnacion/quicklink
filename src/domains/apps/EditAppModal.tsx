import { Image, RotateCcw } from "lucide-react";
import { t, type Lang } from "../../lib/i18n";
import { ModalBase } from "../../shell/ModalBase";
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
  return (
    <ModalBase
      titleId="edit-title"
      onClose={onCancel}
      disableClose={saving}
    >
      <h2 id="edit-title" className="text-base font-semibold text-[var(--fg)] m-0">
        {t(lang, "editar-aplicacion")}
      </h2>

      <label className="flex flex-col gap-1.5" htmlFor="edit-name">
        <span className="text-xs font-semibold text-[var(--muted)]">
          {t(lang, "nombre")}
        </span>
        <input
          id="edit-name"
          className="rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--editor-bg)] px-3 py-2 text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          value={editing.name}
          onChange={(event) => onChange({ ...editing, name: event.target.value })}
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <label
          className="text-xs font-semibold text-[var(--muted)]"
          htmlFor="edit-categorias"
        >
          {t(lang, "categorias")}
        </label>
        <select
          id="edit-categorias"
          className="rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--editor-bg)] px-3 py-2 text-[13px] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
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
        <p className="m-0 text-[12px] text-[var(--muted)]" aria-live="polite">
          {t(lang, "categorias-hint")}
        </p>
      </div>

      {editing.version_historial.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[var(--muted)]">
            {t(lang, "version-historial")}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {editing.version_historial.map((version) => (
              <span
                key={version}
                className="rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-code)] dm-tabular"
              >
                {version}
              </span>
            ))}
          </div>
          <p className="m-0 text-[12px] text-[var(--muted)]" aria-live="polite">
            {t(lang, "version-historial-hint")}
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-[var(--muted)]" id="edit-icon-label">
          {t(lang, "icono")}
        </span>
        <div className="flex flex-wrap gap-2" aria-labelledby="edit-icon-label">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-3)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
            onClick={onChooseIcon}
          >
            <Image className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{t(lang, "elegir-icono")}</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-3)] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
            onClick={() =>
              onChange({ ...editing, iconAction: "reset", iconSourcePath: null })
            }
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
            <span>{t(lang, "restablecer-predeterminado")}</span>
          </button>
        </div>
        <p className="m-0 text-[12px] text-[var(--muted)] break-all" aria-live="polite">
          {editing.iconAction === "set" && editing.iconSourcePath
            ? t(lang, "seleccionado", { path: editing.iconSourcePath })
            : editing.iconAction === "reset"
              ? t(lang, "restablecer-al-guardar")
              : t(lang, "sin-cambios-icono")}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line)]">
        <button
          type="button"
          className="rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-[13px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-3)] disabled:opacity-50 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          onClick={onCancel}
          disabled={saving}
        >
          {t(lang, "cancelar")}
        </button>
        <button
          type="button"
          className="rounded-[var(--radius-md)] bg-[var(--accent-strong)] px-3.5 py-2 text-[13px] font-semibold text-[var(--on-accent)] whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-50 transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          onClick={onSave}
          disabled={saving}
        >
          {saving ? t(lang, "guardando") : t(lang, "guardar")}
        </button>
      </div>
    </ModalBase>
  );
}
