import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../../api-client/apiClient";

// A 401 will not change on retry: fail at once so the sign-in prompt appears without delay.
export function shouldRetryQuery(
  failureCount: number,
  error: unknown,
): boolean {
  return (
    failureCount < 2 && !(error instanceof ApiError && error.status === 401)
  );
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      refetchOnWindowFocus: false,
    },
  },
});
