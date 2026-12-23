import { MutationCache, QueryClient } from "@tanstack/react-query";
import { ApiError } from "../../api-client/apiClient";

export const queryClient = new QueryClient({
  // Every useMutation on this client ends here when it fails, also one with its own onError.
  mutationCache: new MutationCache({
    onError: (error) => {
      const answer = error instanceof ApiError ? error : undefined;
      console.error("mutation failed", {
        name: error.name,
        message: error.message,
        status: answer?.status,
        trace_id: answer?.traceId,
      });
    },
  }),
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});
