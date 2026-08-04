import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChangeCoverageBoard } from "../components/ChangeCoverageBoard";
import type { Flow } from "../api";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import { SystemCreateModal } from "../components/SettingsPage/SystemCreateModal";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { APP_PATHS } from "./paths";
import { useAppState } from "./state";

const emptySystemDraft: SystemCreateDraft = { systemName: "" };

export function HomePage() {
  const navigate = useNavigate();
  const { systemId } = useParams();
  const {
    createSystem,
    flows,
    runs,
    selectRun,
    selectedSystemId,
    setSelectedSystemId,
    startRun,
    systemEnvironments,
    systemRecords,
  } = useAppState();
  const [systemCreateOpen, setSystemCreateOpen] = useState(false);
  const [systemDraft, setSystemDraft] = useState<SystemCreateDraft>(emptySystemDraft);
  const [systemCreateError, setSystemCreateError] = useState<string | null>(null);
  const activeSystemId = systemId ?? selectedSystemId;
  const systemCards = systemCardsForEnvironments(systemRecords, systemEnvironments, flows);
  const systemFlows = activeSystemId ? flows.filter((flow) => flow.system_id === activeSystemId) : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemRuns = runs.filter((run) => systemFlowIds.has(run.flow_id));
  const openSystemCreateModal = () => {
    setSystemDraft(emptySystemDraft);
    setSystemCreateError(null);
    setSystemCreateOpen(true);
  };

  const closeSystemCreateModal = () => {
    setSystemCreateOpen(false);
    setSystemCreateError(null);
  };

  const createSystemFromHome = async () => {
    try {
      setSystemCreateError(null);
      const createdSystemId = await createSystem(systemDraft);
      setSystemCreateOpen(false);
      void navigate(APP_PATHS.system(createdSystemId));
    } catch (error) {
      setSystemCreateError(error instanceof Error ? error.message : String(error));
    }
  };

  if (!activeSystemId) {
    return (
      <section className="workspace-home" aria-labelledby="workspace-home-title">
        <div className="page-header workspace-home-header">
          <div>
            <p className="eyebrow">Workspace home</p>
            <h2 id="workspace-home-title">Select a System</h2>
            <p className="muted">
              This is the app entry point: choose one of your Systems first, then work with that System's Flows,
              Environments, and Runs.
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={openSystemCreateModal}>Create new system</button>
        </div>
        {systemCards.length > 0 ? (
          <div className="system-card-grid">
            {systemCards.map((card) => (
              <Link
                key={card.id}
                className="system-card-link"
                to={APP_PATHS.system(card.id)}
                onClick={() => setSelectedSystemId(card.id)}
              >
                <span className="eyebrow">System</span>
                <strong>{card.name}</strong>
                <span>{card.environmentCount} Environment{card.environmentCount === 1 ? "" : "s"}</span>
                <span>{card.flowCount} Flow{card.flowCount === 1 ? "" : "s"}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state-card">
            <h3>No Systems available yet</h3>
            <p className="muted">Create a System here, then choose it to manage its Flows and Runs.</p>
            <button className="settings-link" type="button" onClick={openSystemCreateModal}>Create new system</button>
          </div>
        )}
        {systemCreateOpen ? (
          <SystemCreateModal
            createDraft={systemDraft}
            createError={systemCreateError}
            onClose={closeSystemCreateModal}
            onCreate={() => {
              void createSystemFromHome();
            }}
            onDraftChange={setSystemDraft}
          />
        ) : null}
      </section>
    );
  }

  return (
    <section className="system-home" aria-labelledby="system-home-title">
      <div className="page-header">
        <p className="eyebrow">Selected System</p>
        <h2 id="system-home-title">{activeSystemId}</h2>
        <p className="muted">
          System owns Flows and Environments. Runs below are only the runs for this selected System.
        </p>
      </div>
      <ChangeCoverageBoard
        flows={systemFlows}
        runs={systemRuns}
        onOpenRun={selectRun}
        onStartRun={(flowId) => {
          void startRun(flowId);
        }}
      />
    </section>
  );
}

function systemCardsForEnvironments(systems: UserSystemRecord[], environments: EnvironmentPromptDraft[], flows: Flow[]) {
  const counts = new Map<string, { environmentCount: number; flowCount: number; id: string; name: string }>();
  for (const system of systems) {
    counts.set(system.id, { environmentCount: 0, flowCount: 0, id: system.id, name: system.name });
  }
  for (const environment of environments) {
    const name = environment.systemName?.trim() || "Primary website";
    const current = counts.get(name) ?? { environmentCount: 0, flowCount: 0, id: name, name };
    current.environmentCount += 1;
    counts.set(name, current);
  }
  for (const flow of flows) {
    const name = flow.system_id?.trim();
    if (!name) continue;
    const current = counts.get(name) ?? { environmentCount: 0, flowCount: 0, id: name, name };
    current.flowCount += 1;
    counts.set(name, current);
  }
  return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));
}
