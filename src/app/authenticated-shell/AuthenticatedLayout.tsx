import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppIconLinks } from "../head/AppIconLinks";
import { AppShell } from "../AppShell";
import { AppStateProvider } from "../state";
import { isGatePagePath } from "../systems/[systemId]/enforcement-off/enforcement-off-params";
import { WorkspaceUrlSynchronizer } from "./WorkspaceUrlSynchronizer";

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  return (
    <AppStateProvider>
      <WorkspaceUrlSynchronizer />
      {isGatePagePath(pathname) ? (
        <>
          <AppIconLinks />
          <main>{children}</main>
        </>
      ) : (
        <AppShell>{children}</AppShell>
      )}
    </AppStateProvider>
  );
}
