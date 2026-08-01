import { DogfoodRunSetupPage } from "../../../components/DogfoodRunSetupPage";
import { useAppState } from "../../state";

export function NewFlowPage() {
  const { flows, refresh, selectRun } = useAppState();
  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">Dogfood setup</p>
        <h2>Start a release-confidence run</h2>
        <p className="muted">
          Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.
        </p>
      </div>
      <DogfoodRunSetupPage
        existingFlows={flows}
        onStarted={async (run) => {
          selectRun(run.id);
          await refresh();
        }}
      />
    </section>
  );
}
