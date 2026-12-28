import type { AuthLoginOptions } from "../session/auth-session-types";
import { lazy, Suspense } from "react";
import { AuthLoadingScreen } from "./AuthRouteScreens";

// Loaded on demand, so the screen and its copy stay out of the shared bundle.
const LazySessionExpiredScreen = lazy(async () => {
  const module =
    await import("../../components/SessionExpiredScreen/SessionExpiredScreen");
  return { default: module.SessionExpiredScreen };
});

export function SessionExpiredRoute({
  loginWithRedirect,
  onDifferentAccount,
  returnTo,
}: {
  loginWithRedirect: (options?: AuthLoginOptions) => Promise<void>;
  onDifferentAccount: () => void;
  returnTo: string;
}) {
  return (
    <Suspense fallback={<AuthLoadingScreen />}>
      <LazySessionExpiredScreen
        onDifferentAccount={onDifferentAccount}
        returnTo={returnTo}
        onSignIn={() => {
          void loginWithRedirect({ appState: { returnTo } });
        }}
      />
    </Suspense>
  );
}
