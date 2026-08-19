import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useWorkspaceContext } from "../auth/workspace-context";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { useThemeMode } from "../theme";
import { useCreateSystemMutation } from "./queries/workspaceData";
import type { AppState } from "./stateTypes";
import { useWorkspaceTransfer } from "./workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { selectedWorkspaceId } = useWorkspaceContext();
  const createSystemMutation = useCreateSystemMutation();
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  useEffect(() => {
    setSelectedSystemId(null);
  }, [selectedWorkspaceId]);
  const { theme, setTheme } = useThemeMode();

  const createSystem = useCallback(
    async (draft: SystemCreateDraft) => {
      if (!selectedWorkspaceId) {
        throw new Error("Your session does not include a workspace claim.");
      }
      const system = await createSystemMutation.mutateAsync({
        name: draft.systemName.trim(),
        workspaceId: selectedWorkspaceId,
      });
      setSelectedSystemId(system.systemId);
      return system;
    },
    [createSystemMutation, selectedWorkspaceId],
  );

  const { decideWorkspaceImport, exportWorkspace, planWorkspaceImport } =
    useWorkspaceTransfer({
      workspaceId: selectedWorkspaceId,
    });

  const value = useMemo<AppState>(
    () => ({
      createSystem,
      decideWorkspaceImport,
      exportWorkspace,
      planWorkspaceImport,
      selectedSystemId,
      setSelectedSystemId,
      setTheme,
      theme,
    }),
    [
      createSystem,
      decideWorkspaceImport,
      exportWorkspace,
      planWorkspaceImport,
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
