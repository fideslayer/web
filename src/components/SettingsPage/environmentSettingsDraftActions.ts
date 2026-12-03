import type { Dispatch, SetStateAction } from "react";
import {
  removeEnvironment,
  updateEnvironment,
} from "../RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { useTranslation } from "../../i18n";
import { uniqueEnvironmentId } from "./environmentSettingsHelpers";

export const emptyEnvironmentDraft = {
  name: "",
  prompt: "",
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
  const { t } = useTranslation();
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
    prompt: string,
    setCreateError: (value: string) => void,
  ) => {
    let wasAdded = false;
    mutate((current) => {
      if (
        current.environments.some(
          (environment) => environment.name.trim() === name,
        )
      ) {
        setCreateError(t("ui.env.errorNameExists", { name }));
        return current;
      }
      wasAdded = true;
      const id = uniqueEnvironmentId(current.environments, name);
      return {
        ...current,
        selectedEnvironment: id,
        environments: [
          ...current.environments,
          { id, systemId, systemName, name, prompt },
        ],
      };
    });
    return wasAdded;
  };
  return { addEnvironment, remove, select, update };
}
