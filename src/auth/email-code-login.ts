import type { RedirectLoginOptions } from "@auth0/auth0-react";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";

// Email me a code: the existing Auth0 hosted code flow. In-app OTP is a later slice.
export function startEmailCodeLogin(
  loginWithRedirect: (options?: RedirectLoginOptions) => Promise<void>,
  returnTo: string,
  email: string,
) {
  return loginWithRedirect({
    appState: { returnTo },
    authorizationParams: {
      audience: auth0Config?.audience,
      connection: "email",
      login_hint: email.trim(),
      redirect_uri: auth0RedirectUri,
      scope: auth0AuthorizationScope,
    },
  });
}
