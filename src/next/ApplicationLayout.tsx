import { usePathname, useRouter } from "next/navigation";
import { useCallback, type ReactNode } from "react";
import type { AuthAppState } from "../auth/session/auth-session-types";
import { AuthenticatedRoot } from "../auth/route-guards/AuthenticatedRoot";
import { AuthenticatedRoute } from "../auth/route-guards/AuthenticatedRoute";
import { AuthenticatedLayout } from "../app/authenticated-shell/AuthenticatedLayout";
import { ClientProviders } from "./ClientProviders";

export default function ApplicationLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const onRedirectCallback = useCallback(
    (appState?: AuthAppState) => {
      const returnTo = appState?.returnTo;
      router.replace(
        returnTo?.startsWith("/") && !returnTo.startsWith("//")
          ? returnTo
          : "/",
      );
    },
    [router],
  );
  const isCallback = pathname === "/callback" || pathname === "/auth/callback";
  return (
    <ClientProviders>
      {pathname === "/oauth/mcp/authorize" ? (
        <AuthenticatedRoot>
          <AuthenticatedRoute>{children}</AuthenticatedRoute>
        </AuthenticatedRoot>
      ) : (
        <AuthenticatedRoot onRedirectCallback={onRedirectCallback}>
          <AuthenticatedRoute allowDevAuthBypass>
            {isCallback ? (
              children
            ) : (
              <AuthenticatedLayout>{children}</AuthenticatedLayout>
            )}
          </AuthenticatedRoute>
        </AuthenticatedRoot>
      )}
    </ClientProviders>
  );
}
