import { APP_PATHS } from "../../app/paths";
import "./system-run-model.css";

export function SystemRunModelMap() {
  return (
    <section className="system-run-model" aria-labelledby="system-run-model-title">
      <div>
        <p className="eyebrow">System URL model</p>
        <h3 id="system-run-model-title">System owns Flows and Environments</h3>
        <p className="muted">
          Flows are reusable journeys. Environments are runnable targets. A Run connects one Flow to one Environment.
        </p>
      </div>
      <div className="system-run-model-grid" aria-label="Canonical system resource paths">
        <ModelNode label="System" path={APP_PATHS.system("product-web-app")} />
        <ModelNode label="Flows" path={APP_PATHS.systemFlows("product-web-app")} />
        <ModelNode label="Environments" path={APP_PATHS.systemEnvironments("product-web-app")} />
        <ModelNode label="Runs" path={APP_PATHS.systemRun("product-web-app", "run_123")} />
      </div>
      <p className="system-run-model-rule">
        Canonical UI identity: <code>/systems/:systemId/flows/:flowId</code> and{" "}
        <code>/systems/:systemId/environments/:environmentKey</code> are siblings;{" "}
        <code>/systems/:systemId/runs/:runId</code> carries <code>flow_id + environment_key</code>.
      </p>
    </section>
  );
}

function ModelNode({ label, path }: { label: string; path: string }) {
  return <div className="system-run-model-node"><strong>{label}</strong><code>{path}</code></div>;
}
