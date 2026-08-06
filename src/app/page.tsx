import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChangeCoverageBoard } from "../components/ChangeCoverageBoard";
import type { Flow } from "../api";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import { SystemCreateModal } from "../components/SettingsPage/SystemCreateModal";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { SystemOverviewDashboard } from "../components/SystemOverviewDashboard";
import type { SystemOverviewCard } from "../components/SystemOverviewDashboard";
import { APP_PATHS } from "./paths";
import { useAppState } from "./state";
import { useTranslation } from "../i18n";
import "./onboarding.css";

const emptySystemDraft: SystemCreateDraft = { systemName: "" };

export function HomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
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
      <>
        <div className="onboarding-home-callout">
          <div>
            <p className="eyebrow">{t("onboarding.eyebrow")}</p>
            <h2>{t("onboarding.title")}</h2>
            <p>{t("onboarding.description")}</p>
          </div>
          <Link className="onboarding-choice-action onboarding-choice-action-primary" to={APP_PATHS.onboarding}>
            {t("app.layout.getStarted")}
          </Link>
        </div>
        <SystemOverviewDashboard
          cards={systemCards}
          environmentsPath={APP_PATHS.environments}
          systemPath={APP_PATHS.system}
          onCreateSystem={openSystemCreateModal}
          onSelectSystem={setSelectedSystemId}
        />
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
      </>
    );
  }

  return (
    <section className="system-home" aria-labelledby="system-home-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.home.selectedSystem")}</p>
        <h2 id="system-home-title">{activeSystemId}</h2>
        <p className="muted">
          {t("ui.home.selectedSystemDescription")}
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
  const counts = new Map<string, SystemOverviewCard>();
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
