export type {
  EnvironmentSettings,
  Evidence,
  Flow,
  Run,
  RunProgressItem,
  Schedule,
  Validation,
  WorkspaceReport,
} from "./apiTypes";
export { setAccessTokenProvider } from "./apiClient";

import { runApi } from "./apiRuns";
import { systemApi } from "./apiSystems";
import { workflowApi } from "./apiWorkflows";
import { workspaceApi } from "./apiWorkspace";

export const api = {
  ...workflowApi,
  ...workspaceApi,
  ...systemApi,
  ...runApi,
};
