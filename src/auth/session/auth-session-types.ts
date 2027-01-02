// The only auth surface the rest of the app uses. Auth0 and OIDC adapters map onto it.

export type AuthAppState = {
  returnTo?: string;
  assistantAuthorization?: boolean;
  [key: string]: unknown;
};

type AuthUser = {
  sub?: string;
  email?: string;
  name?: string;
  given_name?: string;
};

type AuthAuthorizationParams = {
  audience?: string;
  connection?: string;
  redirect_uri?: string;
  scope?: string;
  [key: string]: unknown;
};

export type AuthLoginOptions = {
  appState?: AuthAppState;
  authorizationParams?: AuthAuthorizationParams;
  // Captures the authorize URL without navigating. Auth0 email-code and magic-link only.
  openUrl?: (url: string) => void;
};

export type AuthTokenOptions = {
  authorizationParams?: { audience?: string; scope?: string };
};

type AuthSessionError = Error & { error?: string; state?: string };

export type AuthSession = {
  error: AuthSessionError | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | undefined;
  login: (options?: AuthLoginOptions) => Promise<void>;
  logout: (options?: { returnTo?: string }) => Promise<void>;
  getAccessToken: (options?: AuthTokenOptions) => Promise<string>;
  getIdTokenClaims: () => Promise<Record<string, unknown> | undefined>;
};
