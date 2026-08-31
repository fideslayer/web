import type { SystemMember } from "../../../systemAccessTypes";

export type SystemAccessRoleSummary = Record<SystemMember["role"], number>;

export function systemAccessRoleSummary(
  members: SystemMember[],
): SystemAccessRoleSummary {
  return members.reduce<SystemAccessRoleSummary>(
    (summary, member) => {
      summary[member.role] += 1;
      return summary;
    },
    { owner: 0, manager: 0, viewer: 0 },
  );
}
