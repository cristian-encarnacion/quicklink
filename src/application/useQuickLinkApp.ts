import { useAppCatalog } from "./useAppCatalog";
import { usePreferences } from "./usePreferences";
import { useToast } from "./useToast";

export function useQuickLinkApp() {
  const preferences = usePreferences();
  const { toast, showToast, dismissToast } = useToast();
  const catalog = useAppCatalog(preferences.lang, showToast);

  return {
    ...preferences,
    ...catalog,
    toast,
    dismissToast,
  };
}
