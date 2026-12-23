// Picks the provider adapter once, from the build-time switch. The choice never changes at runtime.
import { useAuth0Session } from "./auth0-session";
import { authProviderKind } from "../config/authConfig";
import { useOidcSession } from "./oidc-session";
import type { AuthSession } from "./auth-session-types";

export const useAuthSession: () => AuthSession =
  authProviderKind === "oidc" ? useOidcSession : useAuth0Session;
