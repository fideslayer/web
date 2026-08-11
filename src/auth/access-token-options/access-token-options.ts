import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";

export function accessTokenOptions(
  audience: string | undefined,
): GetTokenSilentlyOptions | undefined {
  return audience ? { authorizationParams: { audience } } : undefined;
}
