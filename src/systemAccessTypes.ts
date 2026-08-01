type SystemAction = "view_system" | "edit_system" | "manage_environments" | "create_flow" | "edit_flow" | "trigger_run" | "view_report" | "manage_access";

interface SystemAccessGrant { required: Record<string, string>; }

export interface SystemAccessPolicy { workspace_id: string; grants: Partial<Record<SystemAction, SystemAccessGrant[]>>; }
