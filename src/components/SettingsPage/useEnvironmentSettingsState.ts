import { useEffect, useMemo, useState } from "react";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { useSystemsQuery } from "../../app/queries/systems";
import { useRenameSystemMutation } from "../../app/queries/workspaceData";
import {
  emptyEnvironmentDraft,
  useEnvironmentSettingsDraftActions,
  type EnvironmentSettingsState,
} from "./environmentSettingsDraftActions";
import { useTranslation } from "../../i18n";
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
  const renameSystem = useRenameSystemMutation();
  const { t } = useTranslation();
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
    (item) => item.name.trim() && item.prompt.trim(),
  ).length;
  const persistence = useEnvironmentSettingsPersistence(
    state,
    setState,
    setSaved,
    setError,
  );
  const createEnvironment = () => {
    const { name, prompt, systemId, systemName } = createDraft;
    if (![systemId, systemName, name, prompt].every((value) => value.trim())) {
      return setCreateError(t("ui.env.errorRequiredBeforeAdd"));
    }
    if (
      actions.addEnvironment(
        systemId.trim(),
        systemName.trim(),
        name.trim(),
        prompt.trim(),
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
    resourceUnavailable: loadOnMount && systemsQuery.environmentsQuery.isError,
    retryResource: () => void systemsQuery.environmentsQuery.refetch(),
    retryingResource: systemsQuery.environmentsQuery.isFetching,
    saved,
    selected,
    state,
    systems: systemsQuery.systems,
    closeCreateModal: () => {
      setCreateModalOpen(false);
      setCreateError(null);
    },
    renameSystem: (systemId: string, name: string) => {
      if (name.trim()) renameSystem.mutate({ systemId, name: name.trim() });
    },
    openCreateModal: (systemId: string, systemName: string) => {
      setCreateDraft({ ...emptyEnvironmentDraft, systemId, systemName });
      setCreateError(null);
      setCreateModalOpen(true);
    },
    setCreateDraft,
  };
}
