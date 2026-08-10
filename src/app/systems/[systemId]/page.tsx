import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { SchedulePanel } from "../../../components/SchedulePanel";
import { APP_PATHS } from "../../paths";
import { useSystemSchedulesQuery } from "../../queries/workspaceData";
import { useAppState } from "../../state";
import { useTranslation } from "../../../i18n";

export function SystemPage() {
  const systemId = useParams().systemId ?? "";
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const { flows, refresh } = useAppState();
  const schedulesQuery = useSystemSchedulesQuery(decodedSystemId);
  const schedules = schedulesQuery.data ?? [];
  const error = schedulesQuery.error ? String(schedulesQuery.error) : null;
  const systemFlows = flows.filter(
    (flow) => flow.system_id === decodedSystemId,
  );

  const refreshSystemSchedules = useCallback(async () => {
    await Promise.all([schedulesQuery.refetch(), refresh()]);
  }, [refresh, schedulesQuery]);

  return (
    <section className="schedules-page" aria-labelledby="system-page-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <h2 id="system-page-title">
          {decodedSystemId || t("ui.system.pageEyebrow")}
        </h2>
        <p className="muted">{t("ui.system.pageDescription")}</p>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.system.configuration")}</h3>
          <p className="muted">{t("ui.system.configurationDescription")}</p>
          {error ? (
            <p className="settings-error" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <Link
          className="use-in-run-link"
          to={APP_PATHS.systemEnvironments(decodedSystemId)}
        >
          {t("ui.system.edit")}
        </Link>
      </div>
      <SchedulePanel
        flows={systemFlows}
        schedules={schedules}
        systemId={decodedSystemId}
        onChanged={refreshSystemSchedules}
      />
    </section>
  );
}
