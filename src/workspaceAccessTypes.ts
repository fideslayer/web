export type WorkspaceMembershipRole = "owner" | "member";

export interface Workspace {
  id: string;
  name: string;
}

export interface WorkspaceMembership {
  user_id: string;
  role: WorkspaceMembershipRole;
}
