import { useMemo, useState } from "react";
import { api } from "../../api";
import type { Flow, Run } from "../../api";
import { ChangeContextSetup } from "./ChangeContextSetup";
import { DogfoodFlowGoalSetup } from "./DogfoodFlowGoalSetup";
import { DogfoodReportContractSetup } from "./DogfoodReportContractSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { PreRunDogfoodPreview } from "./PreRunDogfoodPreview";
import { buildDogfoodFlow, deriveDogfoodPreview, initialDogfoodSetup, validateDogfoodSetup } from "./dogfoodSetup";
import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  onStarted: (run: Run, flow: Flow) => Promise<void> | void;
}

export function DogfoodRunSetupPage({ onStarted }: Props) {
  const [state, setState] = useState<DogfoodSetupState>(initialDogfoodSetup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => deriveDogfoodPreview(state), [state]);

  const update = (patch: Partial<DogfoodSetupState>) => {
    setState((current) => ({ ...current, ...patch }));
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const validation = validateDogfoodSetup(state);
      if (validation) throw new Error(validation);
      const flow = await api.createFlow(buildDogfoodFlow(state));
      const run = await api.startRun(flow.id);
      await onStarted(run, flow);
      setState(initialDogfoodSetup);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dogfood-setup">
      <div className="setup-fields">
        <ChangeContextSetup state={state} onChange={update} />
        <IntegratedEnvironmentSetup state={state} onChange={update} />
        <DogfoodFlowGoalSetup state={state} onChange={update} />
        <DogfoodReportContractSetup state={state} onChange={update} />
      </div>
      <div className="setup-summary">
        <PreRunDogfoodPreview preview={preview} />
        {error && <div className="error">{error}</div>}
        <div className="actions">
          <button disabled={busy} type="button" onClick={submit}>
            {busy ? "Starting dogfood run…" : "Start dogfood run"}
          </button>
        </div>
      </div>
    </div>
  );
}
