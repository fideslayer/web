import type { Flow, Run, WorkspaceReport } from "../../api";
import type { RunSetupState } from "./runSetup";

export interface RunSetupPageProps {
  activeStepIndex?: number;
  existingFlows?: Flow[];
  existingReports?: WorkspaceReport[];
  initialFlowIds?: string[];
  initialReportIds?: string[];
  initialState?: RunSetupState;
  onStarted: (runs: Run[]) => Promise<void> | void;
}
