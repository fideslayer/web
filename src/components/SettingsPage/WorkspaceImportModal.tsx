import { PlanImportView } from "../PlanImportView/PlanImportView";
import type { WorkspaceImportPlan } from "../../workspaceImportPlan";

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
        return await decideWorkspaceImport(plan.planId, "approve");
      }}
      onDeny={async () => {
        await decideWorkspaceImport(plan.planId, "deny");
      }}
      onResolved={onResolved}
    />
  );
}
