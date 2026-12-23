import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../../api-client/apiClient";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A 401 will not change on retry: fail at once so the sign-in prompt appears without delay.
      retry: (failureCount, error) =>
        failureCount < 2 &&
        !(error instanceof ApiError && error.status === 401),
      refetchOnWindowFocus: false,
    },
  },
});
