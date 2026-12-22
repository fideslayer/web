// screenshot-policy: nonvisual-query-rewire (Registry report type only)
import type { Flow, Run, SystemReport } from "../../../api";
import type { RunSetupState } from "../runSetup";

export interface RunSetupPageProps {
  activeStepIndex?: number;
  existingFlows?: Flow[];
  existingReports?: SystemReport[];
  initialFlowIds?: string[];
  initialReportIds?: string[];
  initialState?: RunSetupState;
  onStarted: (runs: Run[]) => Promise<void> | void;
}
