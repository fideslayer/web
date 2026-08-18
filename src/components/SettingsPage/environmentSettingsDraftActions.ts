import type { Dispatch, SetStateAction } from "react";
import {
  removeEnvironment,
  updateEnvironment,
} from "../RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import type { EnvironmentRef } from "../../api";
import { sameEnvironmentRef } from "../../environmentRef";
import { uniqueEnvironmentRef } from "./environmentSettingsHelpers";

export const emptyEnvironmentDraft = {
  name: "",
  prompt: "",
  systemId: "",
  systemName: "",
};

export interface EnvironmentSettingsState {
  selectedEnvironment: EnvironmentRef | null;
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
  const update = (
    reference: EnvironmentRef,
    patch: Partial<EnvironmentPromptDraft>,
  ) => {
    mutate((current) => ({
      ...current,
      environments: updateEnvironment(current, reference, patch),
    }));
  };
  const remove = (reference: EnvironmentRef) =>
    mutate((current) => removeEnvironment(current, reference));
  const select = (reference: EnvironmentRef) =>
    setState((current) => ({ ...current, selectedEnvironment: reference }));
  const addEnvironment = (
    systemId: string,
    systemName: string,
    name: string,
    prompt: string,
    setCreateError: (value: string) => void,
  ) => {
    let wasAdded = false;
    mutate((current) => {
      if (
        current.environments.some(
          (environment) =>
            environment.reference.system_id === systemId &&
            environment.reference.key.trim() === name,
        )
      ) {
        setCreateError(`Environment name ${name} already exists.`);
        return current;
      }
      wasAdded = true;
      const reference = uniqueEnvironmentRef(
        current.environments,
        systemId,
        name,
      );
      return {
        ...current,
        selectedEnvironment: reference,
        environments: [
          ...current.environments,
          {
            prompt,
            reference,
            systemName,
          },
        ],
      };
    });
    return wasAdded;
  };
  return { addEnvironment, remove, select, update };
}
