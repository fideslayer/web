import { useEffect, useMemo, useState } from "react";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { readEnvironmentPrompts } from "../RunSetupPage/environmentPreferences";
import { useSystemsQuery } from "../../app/queries/systems";
import { useEnvironmentSettingsPersistence } from "./useEnvironmentSettingsPersistence";
import {
  createSystemFromDraft,
  emptyEnvironmentDraft,
  useEnvironmentSettingsDraftActions,
  type EnvironmentSettingsState,
} from "./environmentSettingsDraftActions";
import type { SystemCreateDraft } from "./SystemCreateModal";

export interface EnvironmentSettingsProps {
  initialCreateModalOpen?: boolean;
  initialSystemCreateModalOpen?: boolean;
  initialEnvironments?: EnvironmentPromptDraft[];
  initialError?: string | null;
  loadOnMount?: boolean;
}

const emptySystemDraft: SystemCreateDraft = { systemName: "" };

export function useEnvironmentSettingsState({
  initialCreateModalOpen = false,
  initialSystemCreateModalOpen = false,
  initialEnvironments,
  initialError = null,
  loadOnMount = true,
}: EnvironmentSettingsProps = {}) {
  const systemsQuery = useSystemsQuery();
  const [state, setState] = useState<EnvironmentSettingsState>(() => {
    const environments = initialEnvironments ?? readEnvironmentPrompts();
    return { selectedEnvironment: environments[0]?.id ?? "", environments };
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [createModalOpen, setCreateModalOpen] = useState(
    initialCreateModalOpen,
  );
  const [createDraft, setCreateDraft] = useState(emptyEnvironmentDraft);
  const [createError, setCreateError] = useState<string | null>(null);
  const [systemCreateOpen, setSystemCreateOpen] = useState(
    initialSystemCreateModalOpen,
  );
  const [systemDraft, setSystemDraft] =
    useState<SystemCreateDraft>(emptySystemDraft);
  const [systemCreateError, setSystemCreateError] = useState<string | null>(
    null,
  );
  const actions = useEnvironmentSettingsDraftActions({
    setError,
    setSaved,
    setState,
  });

  useEffect(() => {
    if (!loadOnMount || !systemsQuery.data) return;
    setState({
      selectedEnvironment: systemsQuery.data[0]?.id ?? "",
      environments: systemsQuery.data,
    });
  }, [loadOnMount, systemsQuery.data]);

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
  const createSystem = () =>
    createSystemFromDraft({
      environments: state.environments,
      systemName: systemDraft.systemName,
      setError: setSystemCreateError,
      setOpen: setSystemCreateOpen,
      setSaved,
    });

  return {
    ...actions,
    completeCount,
    createDraft,
    createError,
    createModalOpen,
    createEnvironment,
    createSystem,
    error,
    loading: loadOnMount && systemsQuery.isLoading,
    ...persistence,
    saved,
    selected,
    state,
    systemCreateError,
    systemCreateOpen,
    systemDraft,
    closeCreateModal: () => {
      setCreateModalOpen(false);
      setCreateError(null);
    },
    closeSystemCreateModal: () => {
      setSystemCreateOpen(false);
      setSystemCreateError(null);
    },
    openCreateModal: (systemName: string) => {
      setCreateDraft({ ...emptyEnvironmentDraft, systemName });
      setCreateError(null);
      setCreateModalOpen(true);
    },
    openSystemCreateModal: () => {
      setSystemDraft(emptySystemDraft);
      setSystemCreateError(null);
      setSystemCreateOpen(true);
    },
    setCreateDraft,
    setSystemDraft,
  };
}
