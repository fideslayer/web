import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import { useWorkspaceContext } from "../auth/workspace-context";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import {
  selectSystem,
  systemSelectionCleared,
} from "../features/system-navigation/system-navigation-slice";
import { useThemeMode } from "../theme-mode/theme";
import { useAppDispatch } from "./hooks";
import { useCreateSystemMutation } from "./queries/workspaceData";
import type { AppState } from "./state-types/stateTypes";
import { useWorkspaceTransfer } from "./workspace-transfer/workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { selectedWorkspaceId } = useWorkspaceContext();
  const dispatch = useAppDispatch();
  const createSystemMutation = useCreateSystemMutation();
  useEffect(() => {
    dispatch(systemSelectionCleared());
  }, [dispatch, selectedWorkspaceId]);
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
      dispatch(selectSystem(system.systemId));
      return system;
    },
    [createSystemMutation, dispatch, selectedWorkspaceId],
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
      setTheme,
      theme,
    }),
    [
      createSystem,
      decideWorkspaceImport,
      exportWorkspace,
      planWorkspaceImport,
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
