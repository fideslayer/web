import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import { api } from "../../../api";

const tokenAttributeProfileQueryKey = ["token-attribute-profile"] as const;

export function useTokenAttributeProfileQuery(): UseQueryResult<
  Awaited<ReturnType<typeof api.getTokenAttributeProfile>>
> {
  return useQuery({
    queryKey: tokenAttributeProfileQueryKey,
    queryFn: api.getTokenAttributeProfile,
  });
}

export function useUpdateTokenAttributeProfileMutation(): UseMutationResult<
  Awaited<ReturnType<typeof api.updateTokenAttributeProfile>>,
  Error,
  string[]
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestedCapabilities: string[]) =>
      api.updateTokenAttributeProfile(requestedCapabilities),
    onSuccess: (profile) =>
      queryClient.setQueryData(tokenAttributeProfileQueryKey, profile),
  });
}
