import type { Flow, Validation, WorkspaceReport } from "../../api";
import type { RunSetupState } from "./runSetup";

export interface RunSetupPageProps {
  activeStepIndex?: number;
  existingFlows?: Flow[];
  existingReports?: WorkspaceReport[];
  initialState?: RunSetupState;
  onStarted: (validation: Validation) => Promise<void> | void;
}
