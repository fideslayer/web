import type { Dispatch, SetStateAction } from "react";
import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import {
  removeEnvironment,
  updateEnvironment,
} from "../RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { uniqueEnvironmentId } from "./environmentSettingsHelpers";
import { createUserSystem, readUserSystems } from "./systemPreferences";

export const emptyEnvironmentDraft = {
  initialPrompt: "",
  name: "",
  siteUrl: "",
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
  const renameSystem = (systemName: string, nextName: string) =>
    mutate((current) => ({
      ...current,
      environments: current.environments.map((environment) =>
        (environment.systemName?.trim() || "Primary website") === systemName
          ? { ...environment, systemName: nextName }
          : environment,
      ),
    }));
  const updateSystemPolicy = (
    systemName: string,
    accessPolicy: SystemAccessPolicy,
  ) =>
    mutate((current) => ({
      ...current,
      environments: current.environments.map((environment) =>
        (environment.systemName?.trim() || "Primary website") === systemName
          ? { ...environment, accessPolicy }
          : environment,
      ),
    }));
  return {
    addEnvironment,
    remove,
    renameSystem,
    select,
    update,
    updateSystemPolicy,
  };
}

export function createSystemFromDraft({
  environments,
  systemName,
  setError,
  setOpen,
  setSaved,
}: {
  environments: EnvironmentPromptDraft[];
  systemName: string;
  setError: (error: string) => void;
  setOpen: (open: boolean) => void;
  setSaved: (saved: boolean) => void;
}) {
  try {
    createSystemPreference(environments, systemName);
    setSaved(true);
    setOpen(false);
  } catch (cause) {
    setError(cause instanceof Error ? cause.message : String(cause));
  }
}

function createSystemPreference(
  environments: EnvironmentPromptDraft[],
  systemName: string,
) {
  createUserSystem(readUserSystems(environments), systemName.trim());
}
