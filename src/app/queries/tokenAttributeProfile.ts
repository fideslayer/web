import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";

const tokenAttributeProfileQueryKey = ["token-attribute-profile"] as const;

export function useTokenAttributeProfileQuery() {
  return useQuery({
    queryKey: tokenAttributeProfileQueryKey,
    queryFn: api.getTokenAttributeProfile,
  });
}

export function useUpdateTokenAttributeProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestedCapabilities: string[]) =>
      api.updateTokenAttributeProfile(requestedCapabilities),
    onSuccess: (profile) =>
      queryClient.setQueryData(tokenAttributeProfileQueryKey, profile),
  });
}
