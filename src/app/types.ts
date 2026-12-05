export type IconAction = "keep" | "reset" | "set";

export type EditState = {
  id: string;
  name: string;
  categorias: string[];
  version_historial: string[];
  iconAction: IconAction;
  iconSourcePath: string | null;
};
