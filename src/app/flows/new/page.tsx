import { RunSetupPage } from "../../../components/RunSetupPage";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useNavigate } from "react-router-dom";

export function NewFlowPage() {
  const { flows, refresh } = useAppState();
  const navigate = useNavigate();
  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">Run setup</p>
        <h2>Start a release-confidence run</h2>
        <p className="muted">
          Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.
        </p>
      </div>
      <RunSetupPage
        existingFlows={flows}
        onStarted={async () => {
          await refresh();
          void navigate(APP_PATHS.releaseReview);
        }}
      />
    </section>
  );
}
