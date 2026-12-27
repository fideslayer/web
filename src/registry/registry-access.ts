import { trace } from "@opentelemetry/api";
import {
  reportRegistryAccessFailure,
  unselectedWorkspaceError,
  type WorkspaceListState,
} from "./access-internals/registry-access-error";
import {
  dropRegistryTokens,
  freshRegistryAccess,
  mintRegistryAccess,
} from "./access-internals/registry-token-cache";
import {
  clearWorkspaceWait,
  waitWhile,
  workspaceWaitExpired,
} from "./access-internals/workspace-wait";

// Scoped registry access for the active workspace. The token audience is the registry URL to call,
// so the web never stores a registry URL of its own (auth-service workspace record is the source).

export {
  currentRegistryAccess,
  onRegistryAccessMinted,
} from "./access-internals/registry-token-cache";
type UserTokenProvider = () => Promise<string | null>;
// workspaceId is the workspace whose token is returned: a retry must not cross to another workspace.
export type RegistryAccess = {
  baseUrl: string;
  token: string | null;
  workspaceId: string | null;
};
export type { WorkspaceListState };

// callerReports: the caller logs a failure itself, so it is marked on the span but not logged twice.
export type RegistryAccessOptions = {
  signal?: AbortSignal;
  callerReports?: boolean;
};

const tracer = trace.getTracer("fideslayer-registry");

let userTokenProvider: UserTokenProvider | null = null;
let activeWorkspaceId: string | null = null;
let workspaceListState: WorkspaceListState = "loading";

// Drops the cached token, so the next call mints one. The registry calls this after a 401 before a retry.
export function clearRegistryAccess(): void {
  dropRegistryTokens();
}

export function setRegistryUserTokenProvider(
  provider: UserTokenProvider | null,
): void {
  userTokenProvider = provider;
  clearRegistryAccess();
  clearWorkspaceWait();
}

export function activeRegistryWorkspaceId(): string | null {
  return activeWorkspaceId;
}

// Switching workspace drops the cached token, so the next call mints one for the new workspace.
export function setActiveRegistryWorkspace(workspaceId: string | null): void {
  if (workspaceId === activeWorkspaceId) return;
  activeWorkspaceId = workspaceId;
  clearRegistryAccess();
  clearWorkspaceWait();
}

// A change of list state clears an earlier expiry, so a list that recovers is used on the next call.
export function setRegistryWorkspaceListState(state: WorkspaceListState): void {
  if (state === workspaceListState) return;
  workspaceListState = state;
  clearWorkspaceWait();
}

// Without a user token provider (development auth bypass) the same-origin registry proxy is used, unauthenticated.
const SAME_ORIGIN_ACCESS: RegistryAccess = {
  baseUrl: "",
  token: null,
  workspaceId: null,
};

// Waits while the list is loading, for this provider, and until the shared deadline passes.
function awaitWorkspace(
  provider: UserTokenProvider,
  signal?: AbortSignal,
): Promise<void> {
  return waitWhile(
    () =>
      !activeWorkspaceId &&
      workspaceListState === "loading" &&
      !workspaceWaitExpired() &&
      userTokenProvider === provider,
    signal,
  );
}

export async function getRegistryAccess(
  options: RegistryAccessOptions = {},
): Promise<RegistryAccess> {
  const provider = userTokenProvider;
  if (!provider) return SAME_ORIGIN_ACCESS;
  const span = tracer.startSpan("getRegistryAccess");
  try {
    await awaitWorkspace(provider, options.signal);
    // The user changed while this call waited, so it starts again under the new provider.
    if (provider !== userTokenProvider) return await getRegistryAccess(options);
    const workspaceId = activeWorkspaceId;
    if (!workspaceId) {
      const error = unselectedWorkspaceError(
        workspaceListState,
        workspaceWaitExpired(),
      );
      span.addEvent("registry.no_workspace", {
        "registry.error_code": error.code,
      });
      throw error;
    }
    const fresh = freshRegistryAccess(workspaceId);
    if (fresh) {
      span.setAttribute("registry.token_cache", "hit");
      return fresh;
    }
    span.setAttribute("registry.token_cache", "miss");
    return await mintRegistryAccess(workspaceId, provider);
  } catch (error) {
    reportRegistryAccessFailure(span, error, !options.callerReports);
    throw error;
  } finally {
    span.end();
  }
}
