import type { AuthTokenOptions } from "../auth-session-types";

export function accessTokenOptions(
  audience: string | undefined,
  scope?: string,
): AuthTokenOptions | undefined {
  if (!audience) return undefined;

  return {
    authorizationParams: {
      audience,
      ...(scope ? { scope } : {}),
    },
  };
}
