import type {
  SystemMember,
  SystemMemberRole,
} from "../../../../systemAccessTypes";

type MemberRoleFilter = SystemMemberRole | "all";

export function filterSystemAccessMembers(
  members: SystemMember[],
  query: string,
  roleFilter: MemberRoleFilter,
): SystemMember[] {
  const needle = query.trim().toLowerCase();
  return members.filter(
    (member) =>
      (roleFilter === "all" || member.role === roleFilter) &&
      (!needle || member.user_id.toLowerCase().includes(needle)),
  );
}
