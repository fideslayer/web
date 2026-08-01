import { useEffect, useMemo, useState } from "react";
import { api } from "../../api";
import type { Flow, Run } from "../../api";
import { ChangeContextSetup } from "./ChangeContextSetup";
import { DogfoodFlowGoalSetup } from "./DogfoodFlowGoalSetup";
import { DogfoodReportContractSetup } from "./DogfoodReportContractSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { FlowBundleSetup } from "./FlowBundleSetup";
import { PreRunDogfoodPreview } from "./PreRunDogfoodPreview";
import { selectedEnvironmentKey } from "./dogfoodEnvironment";
import { buildDogfoodFlow, createInitialDogfoodSetup, deriveDogfoodPreview, validateDogfoodSetup } from "./dogfoodSetup";
import type { DogfoodSetupState } from "./dogfoodSetup";
import { loadEnvironmentPrompts } from "./environmentPreferences";
import "./dogfood-run-setup.css";

interface Props {
  initialState?: DogfoodSetupState;
  existingFlows?: Flow[];
  onStarted: (run: Run, flow: Flow) => Promise<void> | void;
}

export function DogfoodRunSetupPage({ existingFlows = [], initialState, onStarted }: Props) {
  const [state, setState] = useState<DogfoodSetupState>(() => initialState ?? createInitialDogfoodSetup());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => deriveDogfoodPreview(state), [state]);
  const readiness = setupReadiness(state, preview.blocks.length);

  useEffect(() => {
    if (initialState) return;
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (active) setState((current) => ({
        ...current,
        selectedEnvironment: environments[0]?.id ?? "",
        environments,
      }));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [initialState]);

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
      const environmentKey = selectedEnvironmentKey(state);
      const flowIds = [flow.id, ...state.selectedExistingFlowIds];
      const runs = [];
      for (const flowId of flowIds) runs.push(await api.startRun(flowId, environmentKey));
      await onStarted(runs[0], flow);
      setState(createInitialDogfoodSetup());
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dogfood-setup redesigned">
      <SetupStepper readiness={readiness} />
      <div className="setup-fields setup-flow">
        <ChangeContextSetup state={state} onChange={update} />
        <IntegratedEnvironmentSetup state={state} onChange={update} />
        <DogfoodFlowGoalSetup state={state} onChange={update} />
        <FlowBundleSetup flows={existingFlows} state={state} onChange={update} />
        <DogfoodReportContractSetup state={state} onChange={update} />
      </div>
      <div className="setup-summary receipt-rail">
        <PreRunDogfoodPreview busy={busy} error={error} flowCount={state.selectedExistingFlowIds.length + 1} preview={preview} readiness={readiness} onStart={submit} />
      </div>
    </div>
  );
}

export interface SetupReadiness {
  change: boolean;
  environment: boolean;
  mission: boolean;
  report: boolean;
}

function setupReadiness(state: DogfoodSetupState, reportBlocks: number): SetupReadiness {
  return {
    change: Boolean(state.changeRef.trim() || state.changeSummary.trim() || state.changeKind === "manual_check"),
    environment: state.environments.some((environment) => environment.id === state.selectedEnvironment && environment.name.trim() && environment.initialPrompt.trim()),
    mission: Boolean(state.goal.trim()),
    report: reportBlocks > 0,
  };
}

function SetupStepper({ readiness }: { readiness: SetupReadiness }) {
  const steps = [
    { key: "change", label: "Change", ready: readiness.change },
    { key: "environment", label: "Environment", ready: readiness.environment },
    { key: "mission", label: "Mission", ready: readiness.mission },
    { key: "flows", label: "Flows", ready: readiness.environment && readiness.mission },
    { key: "report", label: "Report", ready: readiness.report },
    { key: "review", label: "Review", ready: readiness.environment && readiness.mission },
  ];

  return (
    <ol className="setup-stepper" aria-label="Run setup progress">
      {steps.map((step, index) => (
        <li className={step.ready ? "done" : index === firstIncomplete(steps) ? "active" : "pending"} key={step.key}>
          <span>{step.ready ? "✓" : index + 1}</span>
          <strong>{step.label}</strong>
        </li>
      ))}
    </ol>
  );
}

function firstIncomplete(steps: { ready: boolean }[]) {
  const index = steps.findIndex((step) => !step.ready);
  return index === -1 ? steps.length - 1 : index;
}
