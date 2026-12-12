import type { ReactNode } from "react";
import { AppShell } from "./AppShell";
import { AppStateProvider } from "./state";
import { WorkspaceUrlSynchronizer } from "./WorkspaceUrlSynchronizer";

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <AppStateProvider>
      <WorkspaceUrlSynchronizer />
      <AppShell>{children}</AppShell>
    </AppStateProvider>
  );
}
