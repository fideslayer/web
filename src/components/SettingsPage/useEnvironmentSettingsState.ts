import { useEffect, useMemo, useState } from "react";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { useSystemsQuery } from "../../app/queries/systems";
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
  const systemsQuery = useSystemsQuery();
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
    if (!loadOnMount || !systemsQuery.environmentsQuery.data) return;
    const environments = systemsQuery.environments;
    setState({
      selectedEnvironment: environments[0]?.id ?? "",
      environments,
    });
  }, [
    loadOnMount,
    systemsQuery.environments,
    systemsQuery.environmentsQuery.data,
  ]);

  const selected = useMemo(
    () =>
      state.environments.find(
        (item) => item.id === state.selectedEnvironment,
      ) ?? state.environments[0],
    [state],
  );
  const completeCount = state.environments.filter(
    (item) => item.name.trim() && item.initialPrompt.trim(),
  ).length;
  const persistence = useEnvironmentSettingsPersistence(
    state,
    setState,
    setSaved,
    setError,
  );
  const createEnvironment = () => {
    const { initialPrompt, name, siteUrl, systemName } = createDraft;
    if (
      ![systemName, name, siteUrl, initialPrompt].every((value) => value.trim())
    ) {
      return setCreateError(
        "Environment name, target URL, and initial prompt are required before adding an environment.",
      );
    }
    if (
      actions.addEnvironment(
        systemName.trim(),
        name.trim(),
        siteUrl.trim(),
        initialPrompt.trim(),
        setCreateError,
      )
    ) {
      setCreateModalOpen(false);
    }
  };

  return {
    ...actions,
    ...persistence,
    completeCount,
    createDraft,
    createEnvironment,
    createError,
    createModalOpen,
    error,
    loading: loadOnMount && systemsQuery.environmentsQuery.isLoading,
    saved,
    selected,
    state,
    closeCreateModal: () => {
      setCreateModalOpen(false);
      setCreateError(null);
    },
    openCreateModal: (systemName: string) => {
      setCreateDraft({ ...emptyEnvironmentDraft, systemName });
      setCreateError(null);
      setCreateModalOpen(true);
    },
    setCreateDraft,
  };
}
