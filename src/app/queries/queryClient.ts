import { QueryClient } from "@tanstack/react-query";
import { retryQuery } from "../../registry/registry-workspace-wait";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: retryQuery,
      refetchOnWindowFocus: false,
    },
  },
});
