import type { SystemMemberRole } from "../../../../systemAccessTypes";

export const SYSTEM_MEMBER_ROLES: SystemMemberRole[] = [
  "owner",
  "manager",
  "viewer",
];

export const SYSTEM_MEMBER_ROLE_LABEL_KEYS = {
  manager: "ui.system.accessRoleManager",
  owner: "ui.system.accessRoleOwner",
  viewer: "ui.system.accessRoleViewer",
} as const;

export function isSystemMemberRole(
  value: string | null,
): value is SystemMemberRole {
  return SYSTEM_MEMBER_ROLES.includes(value as SystemMemberRole);
}

export function systemMemberRoleLabelKey(role: SystemMemberRole) {
  return SYSTEM_MEMBER_ROLE_LABEL_KEYS[role];
}
