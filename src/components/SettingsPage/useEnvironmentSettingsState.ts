import { useEffect, useMemo, useState } from "react";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { useEnvironmentPromptsQuery } from "../../app/queries/systems";
import {
  emptyEnvironmentDraft,
  useEnvironmentSettingsDraftActions,
  type EnvironmentSettingsState,
} from "./environmentSettingsDraftActions";
import { useEnvironmentSettingsPersistence } from "./useEnvironmentSettingsPersistence";

export interface EnvironmentSettingsProps {
  initialCreateModalOpen?: boolean;
  initialEnvironments?: EnvironmentPromptDraft[];
  initialError?: string | null;
  loadOnMount?: boolean;
}

export function useEnvironmentSettingsState({
  initialCreateModalOpen = false,
  initialEnvironments,
  initialError = null,
  loadOnMount = true,
}: EnvironmentSettingsProps = {}) {
  const environmentsQuery = useEnvironmentPromptsQuery();
  const [state, setState] = useState<EnvironmentSettingsState>(() => {
    const environments = initialEnvironments ?? [];
    return { selectedEnvironment: environments[0]?.id ?? "", environments };
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [createModalOpen, setCreateModalOpen] = useState(
    initialCreateModalOpen,
  );
  const [createDraft, setCreateDraft] = useState(emptyEnvironmentDraft);
  const [createError, setCreateError] = useState<string | null>(null);
  const actions = useEnvironmentSettingsDraftActions({
    setError,
    setSaved,
    setState,
  });

  useEffect(() => {
    if (!loadOnMount || !environmentsQuery.data) return;
    const environments = environmentsQuery.data;
    setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
  }, [environmentsQuery.data, loadOnMount]);

  const selected = useMemo(
    () =>
      state.environments.find(
        (item) => item.id === state.selectedEnvironment,
      ) ?? state.environments[0],
    [state],
  );
  const persistence = useEnvironmentSettingsPersistence(
    state,
    setState,
    setSaved,
    setError,
  );
  const createEnvironment = () => {
    const { name, prompt } = createDraft;
    if (![name, prompt].every((value) => value.trim())) {
      setCreateError(
        "Environment key and prompt are required before adding an environment.",
      );
      return;
    }
    if (actions.addEnvironment(name.trim(), prompt.trim(), setCreateError)) {
      setCreateModalOpen(false);
    }
  };

  return {
    ...actions,
    ...persistence,
    createDraft,
    createEnvironment,
    createError,
    createModalOpen,
    error,
    loading: loadOnMount && environmentsQuery.isLoading,
    saved,
    selected,
    state,
    closeCreateModal: () => {
      setCreateModalOpen(false);
      setCreateError(null);
    },
    openCreateModal: () => {
      setCreateDraft(emptyEnvironmentDraft);
      setCreateError(null);
      setCreateModalOpen(true);
    },
    setCreateDraft,
  };
}
