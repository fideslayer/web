import type { Dispatch, SetStateAction } from "react";
import {
  removeEnvironment,
  updateEnvironment,
} from "../../RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";
import { uniqueEnvironmentId } from "./environmentSettingsHelpers";

export const emptyEnvironmentDraft = {
  name: "",
  prompt: "",
};

export interface EnvironmentSettingsState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

type SetError = Dispatch<SetStateAction<string | null>>;
type SetState = Dispatch<SetStateAction<EnvironmentSettingsState>>;

export function useEnvironmentSettingsDraftActions({
  setError,
  setSaved,
  setState,
}: {
  setError: SetError;
  setSaved: Dispatch<SetStateAction<boolean>>;
  setState: SetState;
}) {
  const mutate = (
    updater: (current: EnvironmentSettingsState) => EnvironmentSettingsState,
  ) => {
    setSaved(false);
    setError(null);
    setState(updater);
  };
  const update = (id: string, patch: Partial<EnvironmentPromptDraft>) => {
    mutate((current) => ({
      ...current,
      environments: updateEnvironment(current, id, patch),
    }));
  };
  const remove = (id: string) =>
    mutate((current) => removeEnvironment(current, id));
  const select = (id: string) =>
    setState((current) => ({ ...current, selectedEnvironment: id }));
  // systemId undefined adds to the shared list; a System id adds to that System's own list.
  // The result is decided from `snapshot` synchronously: React may run a state updater
  // later, so a flag set inside the updater would still be false when this returns.
  const addEnvironment = (
    systemId: string | undefined,
    name: string,
    prompt: string,
    setCreateError: (value: string) => void,
    snapshot: EnvironmentSettingsState,
  ) => {
    const isDuplicate = (environments: EnvironmentPromptDraft[]) =>
      environments.some(
        (environment) =>
          environment.systemId === systemId && environment.name.trim() === name,
      );
    if (isDuplicate(snapshot.environments)) {
      setCreateError(`Environment name ${name} already exists.`);
      return false;
    }
    // The updater re-checks the latest queued state, so a stale snapshot cannot add a duplicate.
    mutate((current) => {
      if (isDuplicate(current.environments)) return current;
      const id = uniqueEnvironmentId(current.environments, name);
      return {
        ...current,
        selectedEnvironment: id,
        environments: [...current.environments, { id, systemId, name, prompt }],
      };
    });
    return true;
  };
  return { addEnvironment, remove, select, update };
}
