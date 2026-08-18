export type {
  DeploymentEnvironment,
  EnvironmentRef,
  EnvironmentSettings,
  Evidence,
  Flow,
  Run,
  RunProgressItem,
  Validation,
  WorkspaceReport,
} from "./apiTypes";
export type { TokenAttributeProfile } from "./apiSystems";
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
