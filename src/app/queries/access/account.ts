import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { api } from "../../../api";

/**
 * Deletes the authenticated principal's product and identity records.
 * @returns The account deletion mutation.
 */
export function useDeleteAccountMutation(): UseMutationResult<
  Awaited<ReturnType<typeof api.deleteAccount>>,
  Error,
  void
> {
  return useMutation({
    mutationFn: async () => api.deleteAccount(),
  });
}
