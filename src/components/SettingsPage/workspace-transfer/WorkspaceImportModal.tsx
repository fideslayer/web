import { PlanImportView } from "../../PlanImportView/PlanImportView";
import type { WorkspaceImportPlan } from "../../../workspace-import/workspaceImportPlan";

type WorkspaceImportModalProperties = {
  plan: WorkspaceImportPlan;
  targetWorkspaceName: string;
  decideWorkspaceImport: (
    planId: string,
    decision: "approve" | "deny",
  ) => Promise<unknown>;
  onResolved: () => void;
};

export function WorkspaceImportModal({
  decideWorkspaceImport,
  onResolved,
  plan,
  targetWorkspaceName,
}: WorkspaceImportModalProperties) {
  return (
    <PlanImportView
      opened
      plan={plan}
      targetWorkspaceName={targetWorkspaceName}
      onApprove={async () => {
        // screenshot-policy: nonvisual-query-rewire — forward Registry results; PlanImportView owns the reviewed success UI.
        return decideWorkspaceImport(plan.planId, "approve");
      }}
      onDeny={async () => {
        await decideWorkspaceImport(plan.planId, "deny");
      }}
      onResolved={onResolved}
    />
  );
}
