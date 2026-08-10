import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useThemeMode } from "../theme";
import type { AppState } from "./stateTypes";
import { useWorkspaceTransfer } from "./workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const { theme, setTheme } = useThemeMode();

  const { exportWorkspace, importWorkspace } = useWorkspaceTransfer();

  const value = useMemo<AppState>(
    () => ({
      exportWorkspace,
      importWorkspace,
      selectedSystemId,
      setSelectedSystemId,
      setTheme,
      theme,
    }),
    [exportWorkspace, importWorkspace, selectedSystemId, setTheme, theme],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return value;
}
