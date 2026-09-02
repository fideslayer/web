import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { AppShell } from "./AppShell";
import { AppStateProvider } from "./state";
import { WorkspaceUrlSynchronizer } from "./WorkspaceUrlSynchronizer";

export function AppLayout() {
  // screenshot-policy: nonvisual-navigation-rewire
  // Legacy route content remains mounted through the extracted shared layout.
  return (
    <AuthenticatedLayout>
      <Outlet />
    </AuthenticatedLayout>
  );
}

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <AppStateProvider>
      <WorkspaceUrlSynchronizer />
      <AppShell>{children}</AppShell>
    </AppStateProvider>
  );
}
