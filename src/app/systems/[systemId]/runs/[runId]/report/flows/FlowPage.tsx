import { useParams, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { useRunReportQuery } from "../query/run-report-query";
import { FlowView } from "./FlowView";
import { flowPageModel } from "./model/flow-page-model";
import { useFlowPageText } from "./text/flow-page.translation";

/** The page frame for the loading, error and not-found states. */
function FlowFrame({ children }: { children: ReactNode }) {
  return (
    <section className="run-report-page">
      <AppHeader />
      {children}
    </section>
  );
}

/** Reads the run report and shows one flow of it. */
export function FlowPage() {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const flowId = decodeURIComponent(parameters.flowId ?? "");
  const search = useSearchParams()?.toString() ?? "";
  const reportQuery = useRunReportQuery(runId);
  const t = useFlowPageText();
  if (reportQuery.isError)
    return (
      <FlowFrame>
        <p role="alert" className="run-report-counts">
          {t("ui.flowPage.loadError")}
        </p>
      </FlowFrame>
    );
  if (!reportQuery.data)
    return (
      <FlowFrame>
        <p role="status" className="run-report-counts" aria-busy="true">
          {t("ui.flowPage.loading")}
        </p>
      </FlowFrame>
    );
  const model = flowPageModel(reportQuery.data, flowId);
  if (!model)
    return (
      <FlowFrame>
        <p className="run-report-counts">{t("ui.flowPage.notFound")}</p>
      </FlowFrame>
    );
  return (
    <FlowView
      systemId={systemId}
      runId={runId}
      result={model.flow.verdict}
      model={model}
      search={search}
    />
  );
}
