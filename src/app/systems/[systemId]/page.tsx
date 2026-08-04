import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../../api";
import type { Schedule } from "../../../api";
import { SchedulePanel } from "../../../components/SchedulePanel";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";

export function SystemPage() {
  const systemId = useParams().systemId ?? "";
  const decodedSystemId = decodeURIComponent(systemId);
  const { flows, refresh } = useAppState();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [error, setError] = useState<string | null>(null);
  const systemFlows = flows.filter((flow) => flow.system_id === decodedSystemId);

  const refreshSystemSchedules = useCallback(async () => {
    if (!decodedSystemId) return;
    try {
      const nextSchedules = await api.listSystemSchedules(decodedSystemId);
      setSchedules(nextSchedules);
      setError(null);
      await refresh();
    } catch (nextError) {
      setError(String(nextError));
    }
  }, [decodedSystemId, refresh]);

  useEffect(() => {
    void refreshSystemSchedules();
  }, [refreshSystemSchedules]);

  return (
    <section className="schedules-page" aria-labelledby="system-page-title">
      <div className="page-header">
        <p className="eyebrow">System</p>
        <h2 id="system-page-title">{decodedSystemId || "System"}</h2>
        <p className="muted">
          Manage this System's Flows, Environments, and recurring schedules from one System page.
        </p>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>System configuration</h3>
          <p className="muted">Schedules are saved against this System and can only target this System's Flows and Environments.</p>
          {error ? <p className="settings-error" role="alert">{error}</p> : null}
        </div>
        <Link className="use-in-run-link" to={APP_PATHS.environments}>Edit systems and environments</Link>
      </div>
      <SchedulePanel flows={systemFlows} schedules={schedules} systemId={decodedSystemId} onChanged={refreshSystemSchedules} />
    </section>
  );
}
