export type SystemMemberRole = "owner" | "manager" | "viewer";

export interface SystemMember {
  system_id: string;
  user_id: string;
  role: SystemMemberRole;
}
