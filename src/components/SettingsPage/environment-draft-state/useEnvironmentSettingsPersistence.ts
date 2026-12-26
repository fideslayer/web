import { useState } from "react";
import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";
import { defaultEnvironmentPrompts } from "../../RunSetupPage/environment-preferences/environmentPreferences";
import { useWriteEnvironmentPromptsMutation } from "../../../app/queries/systems";
import { validateEnvironmentPromptDrafts } from "./environmentSettingsHelpers";
import { reportEnvironmentSaveNotices } from "../environment-notice/environmentNoticeTelemetry";
import type { EnvironmentSettingsState } from "./environmentSettingsDraftActions";

export function useEnvironmentSettingsPersistence(
  state: EnvironmentSettingsState,
  setState: (state: EnvironmentSettingsState) => void,
  setSaved: (saved: boolean) => void,
  setError: (error: string | null) => void,
  systemId?: string,
) {
  const mutation = useWriteEnvironmentPromptsMutation();
  const [saving, setSaving] = useState(false);
  const persist = async (environments: EnvironmentPromptDraft[]) => {
    setError(null);
    setSaving(true);
    try {
      const { environments: savedEnvironments, notices } =
        await mutation.mutateAsync(environments);
      setState({
        selectedEnvironment: savedEnvironments[0]?.id ?? "",
        environments: savedEnvironments,
      });
      // A non-owner save keeps the System lists and reports the shared list as not saved.
      setError(notices.length ? notices.join(" ") : null);
      reportEnvironmentSaveNotices(notices.length);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSaving(false);
    }
  };
  const save = async () => {
    const errors = validateEnvironmentPromptDrafts(state.environments);
    if (errors.length)
      return setError(
        `Fix environment settings before saving: ${errors.join(" ")}`,
      );
    await persist(state.environments);
  };
  // Reset replaces only the list being edited; the other list stays as saved.
  const reset = () => {
    const others = state.environments.filter(
      (environment) => environment.systemId !== systemId,
    );
    return persist(
      systemId ? others : [...others, ...defaultEnvironmentPrompts],
    );
  };
  return { reset, save, saving };
}
