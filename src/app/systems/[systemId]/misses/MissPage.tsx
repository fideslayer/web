import { useParams } from "next/navigation";
import { MissReport } from "../../../../components/MissReport/MissReport";
import { useMissReportText } from "../../../../components/MissReport/miss-report.translation";
import { AppHeader } from "../../../AppHeader/AppHeader";
import { useMissActions, useMissReport } from "./miss-queries";

/** The miss report of one late-found gap: cause, runs that said Go, and how to improve. */
export function MissPage() {
  const parameters = useParams<Record<string, string>>();
  const systemId = decodeURIComponent(parameters?.systemId ?? "");
  const missId = decodeURIComponent(parameters?.missId ?? "");
  const t = useMissReportText();
  const report = useMissReport(systemId, missId);
  const { apply, write, rerun } = useMissActions(systemId, missId);
  const failed = apply.isError || write.isError || rerun.isError;
  return (
    <>
      <AppHeader activeSystemId={systemId} />
      {report.isPending ? (
        <p aria-live="polite" role="status">
          {t("ui.missReport.loading")}
        </p>
      ) : null}
      {report.isError ? (
        <div role="alert">
          <p>{t("ui.missReport.loadFailed")}</p>
          <button onClick={() => void report.refetch()} type="button">
            {t("ui.missReport.retry")}
          </button>
        </div>
      ) : null}
      {report.data ? (
        <MissReport
          onApply={(actionId) => apply.mutate(actionId)}
          onRerun={() => rerun.mutate()}
          onWrite={(input) => write.mutate(input)}
          report={report.data}
        />
      ) : null}
      {failed ? <p role="alert">{t("ui.missReport.actionFailed")}</p> : null}
      {rerun.data ? (
        <p role="status">
          {t("ui.missReport.rerunStarted", {
            count: rerun.data.started.length,
          })}
        </p>
      ) : null}
    </>
  );
}
