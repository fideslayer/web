import { literal } from "../../type-assertions";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { SystemMember, SystemMemberRole } from "../../systemAccessTypes";

const systemMemberQueryKey = (systemId: string) =>
  literal(["system-members", systemId]);

export function useSystemMembersQuery(systemId: string) {
  return useQuery({
    queryKey: systemMemberQueryKey(systemId),
    queryFn: () => api.listSystemMembers(systemId),
    enabled: Boolean(systemId),
    select: sortMembers,
  });
}

export function useUpsertSystemMemberMutation(systemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      role,
    }: {
      userId: string;
      role: SystemMemberRole;
    }) => api.upsertSystemMember(systemId, userId, role),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: systemMemberQueryKey(systemId),
      }),
  });
}

export function useRemoveSystemMemberMutation(systemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.removeSystemMember(systemId, userId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: systemMemberQueryKey(systemId),
      }),
  });
}

function sortMembers(members: SystemMember[]) {
  return [...members].sort((left, right) =>
    left.user_id.localeCompare(right.user_id),
  );
}
