import type { Flow, WorkspaceReport } from "../../api";
import type { RunSetupState } from "./runSetup";

export interface RunSetupPageProps {
  activeStepIndex?: number;
  existingFlows?: Flow[];
  existingReports?: WorkspaceReport[];
  initialReportIds?: string[];
  initialState?: RunSetupState;
  onStarted: () => Promise<void> | void;
}
