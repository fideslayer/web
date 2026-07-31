import { useParams } from "react-router-dom";
import { RunDetail } from "../../../components/RunDetail";
import { useAppState } from "../../state";

export function RunDetailPage() {
  const { refresh, selectedFlowForRun } = useAppState();
  const { runId } = useParams();

  if (!runId) return null;

  return <RunDetail flow={selectedFlowForRun(runId)} runId={runId} onChanged={() => {
    void refresh();
  }} />;
}
