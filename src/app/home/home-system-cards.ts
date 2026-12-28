import type { Flow, Run } from "../../api";
import type { SystemReport } from "../../apiTypes";
import type { EnvironmentPromptDraft } from "../../components/RunSetupPage/runEnvironment";
import type { SystemOverviewCard } from "../../components/SystemOverviewDashboard";
import type { SystemRecord } from "../../system-records/systems";

export function systemCardsForEnvironments(
  systems: SystemRecord[],
  environments: EnvironmentPromptDraft[],
  flows: Flow[],
  reports: SystemReport[],
  runs: Run[],
) {
  const counts = new Map<string, SystemOverviewCard>();
  for (const system of systems) {
    counts.set(system.id, {
      environmentCount: 0,
      flowCount: 0,
      id: system.id,
      name: system.name,
      reportCount: 0,
      runCount: 0,
    });
  }
  for (const environment of environments) {
    const systemId = environment.systemId?.trim();
    if (!systemId) continue;
    const current = counts.get(systemId);
    if (current) current.environmentCount += 1;
  }
  for (const flow of flows) {
    const systemId = flow.system_id?.trim();
    if (!systemId) continue;
    const current = counts.get(systemId);
    if (current) current.flowCount += 1;
  }
  for (const report of reports) {
    const systemId = report.system_id?.trim();
    if (!systemId) continue;
    const current = counts.get(systemId);
    if (current) current.reportCount += 1;
  }
  for (const run of runs) {
    const flow = flows.find(({ id }) => id === run.flow_id);
    const systemId = flow?.system_id?.trim();
    if (!systemId) continue;
    const current = counts.get(systemId);
    if (current) current.runCount += 1;
  }
  return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));
}
