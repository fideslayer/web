import { useEffect, useMemo, useState } from "react";
import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import { removeEnvironment, updateEnvironment } from "../RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { loadEnvironmentPrompts, readEnvironmentPrompts, resetEnvironmentPrompts, writeEnvironmentPrompts } from "../RunSetupPage/environmentPreferences";
import { uniqueEnvironmentId, validateEnvironmentPromptDrafts } from "./environmentSettingsHelpers";
import type { SystemCreateDraft } from "./SystemCreateModal";

interface EnvironmentSettingsState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

export interface EnvironmentSettingsProps { initialCreateModalOpen?: boolean; initialSystemCreateModalOpen?: boolean;
  initialEnvironments?: EnvironmentPromptDraft[]; initialError?: string | null; loadOnMount?: boolean; }

const emptySystemDraft: SystemCreateDraft = { systemName: "", environmentName: "", siteUrl: "", initialPrompt: "" };

export function useEnvironmentSettingsState({
  initialCreateModalOpen = false,
  initialSystemCreateModalOpen = false,
  initialEnvironments,
  initialError = null,
  loadOnMount = true,
}: EnvironmentSettingsProps = {}) {
  const [state, setState] = useState<EnvironmentSettingsState>(() => {
    const environments = initialEnvironments ?? readEnvironmentPrompts();
    return { selectedEnvironment: environments[0]?.id ?? "", environments };
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(loadOnMount);
  const [createModalOpen, setCreateModalOpen] = useState(initialCreateModalOpen);
  const [createDraft, setCreateDraft] = useState({ systemName: "", name: "", siteUrl: "", initialPrompt: "" });
  const [createError, setCreateError] = useState<string | null>(null);
  const [systemCreateOpen, setSystemCreateOpen] = useState(initialSystemCreateModalOpen);
  const [systemDraft, setSystemDraft] = useState<SystemCreateDraft>(emptySystemDraft);
  const [systemCreateError, setSystemCreateError] = useState<string | null>(null);

  useEffect(() => {
    if (!loadOnMount) return undefined;
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (active) setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
    }).catch((error_) => {
      if (active) setError(error_ instanceof Error ? error_.message : String(error_));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [loadOnMount]);

  const selected = useMemo(() => state.environments.find((item) => item.id === state.selectedEnvironment) ?? state.environments[0],
    [state.environments, state.selectedEnvironment]);
  const completeCount = state.environments.filter((item) => item.name.trim() && item.initialPrompt.trim()).length;
  const mutate = (updater: (current: EnvironmentSettingsState) => EnvironmentSettingsState) => {
    setSaved(false);
    setError(null);
    setState(updater);
  };
  const update = (id: string, patch: Partial<EnvironmentPromptDraft>) => {
    mutate((current) => ({ ...current, environments: updateEnvironment(current, id, patch) }));
  };
  const remove = (id: string) => mutate((current) => removeEnvironment(current, id));
  const select = (id: string) => setState((current) => ({ ...current, selectedEnvironment: id }));

  const save = async () => {
    setError(null);
    const validationErrors = validateEnvironmentPromptDrafts(state.environments);
    if (validationErrors.length > 0) return setError(`Fix environment settings before saving: ${validationErrors.join(" ")}`);
    setSaving(true);
    try {
      const environments = await writeEnvironmentPrompts(state.environments);
      setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
      setSaved(true);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setSaving(false);
    }
  };
  const reset = async () => {
    setError(null);
    setSaving(true);
    try {
      const environments = await resetEnvironmentPrompts();
      setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
      setSaved(true);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setSaving(false);
    }
  };

  const addEnvironment = (systemName: string, name: string, siteUrl: string, initialPrompt: string, setCreateError: (value: string) => void) => {
    if (state.environments.some((environment) => environment.name.trim() === name)) {
      setCreateError(`Environment name ${name} already exists.`);
      return false;
    }
    const id = uniqueEnvironmentId(state.environments, name);
    mutate((current) => ({
      ...current,
      selectedEnvironment: id,
      environments: [...current.environments, { accessPolicy: defaultSystemAccessPolicy, id, systemName, name, siteUrl, initialPrompt }],
    }));
    return true;
  };
  const renameSystem = (systemName: string, nextName: string) => mutate((current) => ({
    ...current,
    environments: current.environments.map((environment) => (
      (environment.systemName?.trim() || "Primary website") === systemName ? { ...environment, systemName: nextName } : environment
    )),
  }));
  const updateSystemPolicy = (systemName: string, accessPolicy: SystemAccessPolicy) => mutate((current) => ({
    ...current,
    environments: current.environments.map((environment) => (
      (environment.systemName?.trim() || "Primary website") === systemName ? { ...environment, accessPolicy } : environment
    )),
  }));

  return {
    completeCount, createDraft, createError, createModalOpen, error, loading, saved, saving,
    selected, state, systemCreateError, systemCreateOpen, systemDraft,
    closeCreateModal: () => { setCreateModalOpen(false); setCreateError(null); }, closeSystemCreateModal: () => { setSystemCreateOpen(false); setSystemCreateError(null); },
    openCreateModal: (systemName: string) => { setCreateDraft({ systemName, name: "", siteUrl: "", initialPrompt: "" }); setCreateError(null); setCreateModalOpen(true); }, openSystemCreateModal: () => { setSystemDraft(emptySystemDraft); setSystemCreateError(null); setSystemCreateOpen(true); },
    remove, reset, save, select, setCreateDraft, setSystemDraft, update, renameSystem, updateSystemPolicy,
    createEnvironment: () => createEnvironment(createDraft, setCreateError),
    createSystem: () => createSystem(systemDraft, setSystemCreateError),
  };

  function createEnvironment(draft: typeof createDraft, setDraftError: (value: string) => void) {
    const systemName = draft.systemName.trim();
    const name = draft.name.trim();
    const siteUrl = draft.siteUrl.trim();
    const initialPrompt = draft.initialPrompt.trim();
    if (!systemName || !name || !siteUrl || !initialPrompt) return setDraftError("Environment name, target URL, and initial prompt are required before adding an environment.");
    if (addEnvironment(systemName, name, siteUrl, initialPrompt, setDraftError)) setCreateModalOpen(false);
  }
  function createSystem(draft: SystemCreateDraft, setDraftError: (value: string) => void) {
    const systemName = draft.systemName.trim();
    const name = draft.environmentName.trim();
    const siteUrl = draft.siteUrl.trim();
    const initialPrompt = draft.initialPrompt.trim();
    if (!systemName || !name || !siteUrl || !initialPrompt) return setDraftError("System name, first environment name, target URL, and initial prompt are required before creating a system.");
    if (addEnvironment(systemName, name, siteUrl, initialPrompt, setDraftError)) setSystemCreateOpen(false);
  }
}
