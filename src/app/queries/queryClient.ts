import { QueryClient } from "@tanstack/react-query";
import { NO_WORKSPACE_MESSAGE } from "../../registry/registry-access";

// Pages ask for data while the workspace list still loads. That needs short retries, not the
// default 1 s and 2 s backoff. The 30 short retries take as long as the backoff did.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) =>
        failureCount < (error.message === NO_WORKSPACE_MESSAGE ? 30 : 2),
      retryDelay: (failureCount, error) =>
        error.message === NO_WORKSPACE_MESSAGE
          ? 100
          : Math.min(1000 * 2 ** failureCount, 30_000),
      refetchOnWindowFocus: false,
    },
  },
});
