import { useMutation } from "@tanstack/react-query";
import { api } from "../../api";

/** Deletes the authenticated principal's product and identity records. */
export function useDeleteAccountMutation() {
  return useMutation({
    mutationFn: () => api.deleteAccount(),
  });
}
