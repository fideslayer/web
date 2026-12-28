export type {
  EnvironmentSettings,
  Evidence,
  Flow,
  Run,
  SystemReport,
  RunProgressItem,
  Validation,
} from "./apiTypes";
export type { TokenAttributeProfile } from "./api-modules/systems";
export { setAccessTokenProvider } from "./api-client/apiClient";

import { runApi } from "./api-modules/apiRuns";
import { systemApi } from "./api-modules/systems";
import { workflowApi } from "./api-modules/apiWorkflows";
import { workspaceApi } from "./api-modules/apiWorkspace";

export const api = {
  ...workflowApi,
  ...workspaceApi,
  ...systemApi,
  ...runApi,
};
