type SystemAction =
  | "view_system"
  | "edit_system"
  | "manage_environments"
  | "create_flow"
  | "edit_flow"
  | "trigger_run"
  | "view_report"
  | "manage_access";

interface SystemAccessGrant {
  required: Record<string, string>;
}

export interface SystemAccessPolicy {
  workspace_id: string;
  grants: Partial<Record<SystemAction, SystemAccessGrant[]>>;
}

export type SystemMemberRole = "owner" | "manager" | "viewer";

export interface SystemMember {
  system_id: string;
  user_id: string;
  role: SystemMemberRole;
}

export const defaultSystemAccessPolicy: SystemAccessPolicy = {
  workspace_id: "default",
  grants: {
    view_system: roleGrants(["admin", "editor", "runner", "viewer"]),
    edit_system: roleGrants(["admin", "editor"]),
    manage_environments: roleGrants(["admin", "editor"]),
    create_flow: roleGrants(["admin", "editor"]),
    edit_flow: roleGrants(["admin", "editor"]),
    trigger_run: roleGrants(["admin", "editor", "runner"]),
    view_report: roleGrants(["admin", "editor", "runner", "viewer"]),
    manage_access: roleGrants(["admin"]),
  },
};

export function roleGrants(roles: string[]) {
  return roles.map((role) => ({ required: { system_role: role } }));
}
