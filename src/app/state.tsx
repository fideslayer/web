import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { defaultSystemAccessPolicy } from "../systemAccessTypes";
import { useThemeMode } from "../theme";
import { useCreateSystemMutation } from "./queries/workspaceData";
import type { AppState } from "./stateTypes";
import { useWorkspaceTransfer } from "./workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const createSystemMutation = useCreateSystemMutation();
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const { theme, setTheme } = useThemeMode();

  const createSystem = useCallback(
    async (draft: SystemCreateDraft) => {
      const system = await createSystemMutation.mutateAsync({
        name: draft.systemName.trim(),
        workspaceId: defaultSystemAccessPolicy.workspace_id,
      });
      setSelectedSystemId(system.id);
      return system.id;
    },
    [createSystemMutation],
  );

  const { exportWorkspace, importWorkspace } = useWorkspaceTransfer({
    createSystem,
  });

  const value = useMemo<AppState>(
    () => ({
      createSystem,
      exportWorkspace,
      importWorkspace,
      selectedSystemId,
      setSelectedSystemId,
      setTheme,
      theme,
    }),
    [
      createSystem,
      exportWorkspace,
      importWorkspace,
      selectedSystemId,
      setTheme,
      theme,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value)
    throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
