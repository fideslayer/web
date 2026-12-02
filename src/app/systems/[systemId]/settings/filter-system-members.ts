import type {
  SystemMember,
  SystemMemberRole,
} from "../../../../systemAccessTypes";

type MemberFilters = {
  query: string;
  role: SystemMemberRole | null;
};

export function filterSystemMembers(
  members: SystemMember[],
  { query, role }: MemberFilters,
): SystemMember[] {
  const normalizedQuery = query.trim().toLowerCase();
  return members.filter(
    (member) =>
      (role === null || member.role === role) &&
      (!normalizedQuery ||
        member.user_id.toLowerCase().includes(normalizedQuery)),
  );
}
