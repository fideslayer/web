import type { SystemMemberRole } from "../../../../system-access/systemAccessTypes";

export const SYSTEM_MEMBER_ROLES: SystemMemberRole[] = [
  "owner",
  "manager",
  "viewer",
];

const SYSTEM_MEMBER_ROLE_LABEL_KEYS = {
  manager: "ui.system.accessRoleManager",
  owner: "ui.system.accessRoleOwner",
  viewer: "ui.system.accessRoleViewer",
} as const;

export function isSystemMemberRole(
  value: string | null,
): value is SystemMemberRole {
  return value === "owner" || value === "manager" || value === "viewer";
}

export function systemMemberRoleLabelKey(role: SystemMemberRole) {
  return SYSTEM_MEMBER_ROLE_LABEL_KEYS[role];
}
