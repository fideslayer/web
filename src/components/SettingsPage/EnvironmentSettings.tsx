import { useEffect, useMemo, useState } from "react";
import { removeEnvironment, updateEnvironment } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import {
  loadEnvironmentPrompts,
  readEnvironmentPrompts,
  resetEnvironmentPrompts,
  writeEnvironmentPrompts,
} from "../DogfoodRunSetupPage/environmentPreferences";
import {
  EnvironmentEditor,
  EnvironmentRunImpact,
  EnvironmentSaveBar,
  EnvironmentSummary,
} from "./environmentSettingsView";
import { EnvironmentCreateModal } from "./EnvironmentCreateModal";
import { uniqueEnvironmentId, validateEnvironmentPromptDrafts } from "./environmentSettingsHelpers";

interface EnvironmentSettingsState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}
interface EnvironmentSettingsProps {
  initialCreateModalOpen?: boolean;
  initialEnvironments?: EnvironmentPromptDraft[];
  initialError?: string | null;
  loadOnMount?: boolean;
}

export function EnvironmentSettings({
  initialCreateModalOpen = false,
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
  const [createDraft, setCreateDraft] = useState<{ systemName: string; name: string; initialPrompt: string }>({ systemName: "Primary website", name: "", initialPrompt: "" });
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    if (!loadOnMount) return undefined;
    let active = true;
    loadEnvironmentPrompts()
      .then((environments) => {
        if (active) setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
      })
      .catch((error_) => {
        if (active) setError(error_ instanceof Error ? error_.message : String(error_));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [loadOnMount]);

  const selected = useMemo(() => state.environments.find((item) => item.id === state.selectedEnvironment) ?? state.environments[0], [state.environments, state.selectedEnvironment]);
  const completeCount = state.environments.filter((item) => item.name.trim() && item.initialPrompt.trim()).length;
  const mutate = (updater: (current: EnvironmentSettingsState) => EnvironmentSettingsState) => {
    setSaved(false);
    setError(null);
    setState(updater);
  };
  const update = (id: string, patch: Partial<EnvironmentPromptDraft>) => mutate((current) => ({ ...current, environments: updateEnvironment(current, id, patch) }));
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

  return (
    <div className="environment-settings-shell">
      <EnvironmentSummary completeCount={completeCount} environments={state.environments} selected={selected} />
      <div className="environment-management-layout">
        <EnvironmentEditor environments={state.environments} error={error} loading={loading} selectedId={selected?.id} onCreate={openCreateModal} onRemove={remove} onSelect={select} onUpdate={update} />
        <EnvironmentRunImpact selected={selected} />
      </div>
      {createModalOpen ? <EnvironmentCreateModal createDraft={createDraft} createError={createError} onClose={closeCreateModal} onCreate={createEnvironment} onDraftChange={setCreateDraft} /> : null}
      <EnvironmentSaveBar loading={loading} saved={saved} saving={saving} onReset={reset} onSave={save} />
    </div>
  );

  function openCreateModal() {
    setCreateDraft({ systemName: selected?.systemName?.trim() || "Primary website", name: "", initialPrompt: "" });
    setCreateError(null);
    setCreateModalOpen(true);
  }
  function closeCreateModal() {
    setCreateModalOpen(false);
    setCreateError(null);
  }
  function createEnvironment() {
    const systemName = createDraft.systemName.trim() || "Primary website";
    const name = createDraft.name.trim();
    const initialPrompt = createDraft.initialPrompt.trim();
    if (!systemName || !name || !initialPrompt) return setCreateError("System name, environment name, and initial prompt are required before adding an environment.");
    if (state.environments.some((environment) => environment.name.trim() === name)) return setCreateError(`Environment name ${name} already exists.`);
    const id = uniqueEnvironmentId(state.environments, name);
    mutate((current) => ({
      ...current,
      selectedEnvironment: id,
      environments: [
        ...current.environments,
        { accessPolicy: defaultSystemAccessPolicy, id, systemName, name, initialPrompt },
      ],
    }));
    closeCreateModal();
  }
}
