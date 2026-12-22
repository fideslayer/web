import type { components } from "../../../../generated/auth-service";

export type Workspace = components["schemas"]["Workspace"];
type WorkspaceCache = Workspace[] | undefined;
export type WorkspaceMutationContext = { previous: WorkspaceCache };
