import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";
import { isMagicLinkLanding, takeMagicLinkReturnTo } from "./magic-link";

// Returns true while a magic-link landing is still finishing its PKCE login.
export function useMagicLinkLanding(isAuthCallback: boolean): boolean {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const isMagicLink = isAuthCallback && isMagicLinkLanding();

  useEffect(() => {
    if (!isMagicLink || isLoading || isAuthenticated) return;
    // The link opened an Auth0 session; finish with the normal PKCE login.
    void loginWithRedirect({
      appState: { returnTo: takeMagicLinkReturnTo() },
      authorizationParams: {
        audience: auth0Config?.audience,
        connection: "email",
        redirect_uri: auth0RedirectUri,
        scope: auth0AuthorizationScope,
      },
    });
  }, [isMagicLink, isLoading, isAuthenticated, loginWithRedirect]);

  return isMagicLink && !isAuthenticated;
}
