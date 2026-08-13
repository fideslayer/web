import type { Dispatch, SetStateAction } from "react";
import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import {
  removeEnvironment,
  updateEnvironment,
} from "../RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { uniqueEnvironmentId } from "./environmentSettingsHelpers";

export const emptyEnvironmentDraft = {
  initialPrompt: "",
  name: "",
  siteUrl: "",
  systemId: "",
  systemName: "",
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
  const addEnvironment = (
    systemId: string,
    systemName: string,
    name: string,
    siteUrl: string,
    initialPrompt: string,
    setCreateError: (value: string) => void,
  ) => {
    let wasAdded = false;
    mutate((current) => {
      if (
        current.environments.some(
          (environment) => environment.name.trim() === name,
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
        environments: [
          ...current.environments,
          {
            accessPolicy: defaultSystemAccessPolicy,
            id,
            systemId,
            systemName,
            name,
            siteUrl,
            initialPrompt,
          },
        ],
      };
    });
    return wasAdded;
  };
  const updateSystemPolicy = (
    systemId: string,
    accessPolicy: SystemAccessPolicy,
  ) =>
    mutate((current) => ({
      ...current,
      environments: current.environments.map((environment) =>
        environment.systemId === systemId
          ? { ...environment, accessPolicy }
          : environment,
      ),
    }));
  return {
    addEnvironment,
    remove,

    select,
    update,
    updateSystemPolicy,
  };
}
