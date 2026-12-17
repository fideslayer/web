import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";

export function accessTokenOptions(
  audience: string | undefined,
  scope?: string,
): GetTokenSilentlyOptions | undefined {
  if (!audience) return undefined;

  return {
    authorizationParams: {
      audience,
      ...(scope ? { scope } : {}),
    },
  };
}
