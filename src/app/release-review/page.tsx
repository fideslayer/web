import { ReleaseReview } from "../../components/ReleaseReview";
import { useFlowsQuery, useRunsQuery } from "../queries/flowsAndRuns";
import { useValidationsQuery } from "../queries/workspaceData";

export function ReleaseReviewPage() {
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const validationsQuery = useValidationsQuery();

  return (
    <ReleaseReview
      flows={flowsQuery.data ?? []}
      validations={validationsQuery.data ?? []}
      runs={runsQuery.data ?? []}
    />
  );
}
