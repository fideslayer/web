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
  const addEnvironment = (
    systemId: string | undefined,
    name: string,
    prompt: string,
    setCreateError: (value: string) => void,
  ) => {
    let wasAdded = false;
    mutate((current) => {
      if (
        current.environments.some(
          (environment) =>
            environment.systemId === systemId &&
            environment.name.trim() === name,
        )
      ) {
        setCreateError(`Environment name ${name} already exists.`);
        return current;
      }
      wasAdded = true;
      const id = uniqueEnvironmentId(current.environments, name);
      return {
        ...current,
        selectedEnvironment: id,
        environments: [...current.environments, { id, systemId, name, prompt }],
      };
    });
    return wasAdded;
  };
  return { addEnvironment, remove, select, update };
}
