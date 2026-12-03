import { useState } from "react";
import { useTranslation } from "../../i18n";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { defaultEnvironmentPrompts } from "../RunSetupPage/environmentPreferences";
import { useWriteEnvironmentPromptsMutation } from "../../app/queries/systems";
import { validateEnvironmentPromptDrafts } from "./environmentSettingsHelpers";
import type { EnvironmentSettingsState } from "./environmentSettingsDraftActions";

export function useEnvironmentSettingsPersistence(
  state: EnvironmentSettingsState,
  setState: (state: EnvironmentSettingsState) => void,
  setSaved: (saved: boolean) => void,
  setError: (error: string | null) => void,
) {
  const mutation = useWriteEnvironmentPromptsMutation();
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const persist = async (environments: EnvironmentPromptDraft[]) => {
    setError(null);
    setSaving(true);
    try {
      const savedEnvironments = await mutation.mutateAsync(environments);
      setState({
        selectedEnvironment: savedEnvironments[0]?.id ?? "",
        environments: savedEnvironments,
      });
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSaving(false);
    }
  };
  const save = async () => {
    const errors = validateEnvironmentPromptDrafts(state.environments, t);
    if (errors.length)
      return setError(
        t("ui.env.fixBeforeSaving", { errors: errors.join(" ") }),
      );
    await persist(state.environments);
  };
  return { reset: () => persist(defaultEnvironmentPrompts), save, saving };
}
