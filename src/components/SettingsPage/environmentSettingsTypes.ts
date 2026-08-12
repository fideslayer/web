import type { SystemAccessPolicy } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";

export interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedId: string | undefined;
  systemName?: string;
  onCreateEnvironment: (systemName: string) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onSystemPolicyChange: (
    systemName: string,
    policy: SystemAccessPolicy,
  ) => void;
  onSystemRename: (systemName: string, nextName: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export interface EnvironmentRunImpactProps {
  selected: EnvironmentPromptDraft | undefined;
}

export interface EnvironmentSaveBarProps {
  loading: boolean;
  saved: boolean;
  saving: boolean;
  onReset: () => void;
  onSave: () => void;
}
