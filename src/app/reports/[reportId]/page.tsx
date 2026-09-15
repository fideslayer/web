import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import {
  systemReportCreationContext,
  systemReportReturnPath,
} from "../../system-report-navigation";
import {
  useCreateReportVersionMutation,
  useReportVersionsQuery,
  useUpdateWorkspaceReportMutation,
  useWorkspaceReportQuery,
} from "../../queries/workspaceReports";
import { useWorkspaceReportScope } from "../workspace-report-scope";
import { ReportEditorResourceState } from "./ReportEditorResourceState";
import { ReportVersionActions } from "./ReportVersionActions";
import { ReportVersionHistory } from "./ReportVersionHistory";
import { reportEditorResourceState } from "./report-editor-resource-state";

export function EditReportPage() {
  const {
    reportId = "",
    systemId,
    workspaceId: routeWorkspaceId,
  } = useParams<Record<string, string>>() ?? {};
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const reportQuery = useWorkspaceReportQuery(workspaceId, reportId);
  const reportVersionsQuery = useReportVersionsQuery(reportId);
  const updateReport = useUpdateWorkspaceReportMutation(workspaceId);
  const createReportVersion = useCreateReportVersionMutation(workspaceId);
  const { t } = useTranslation();
  const router = useRouter();
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const [versionError, setVersionError] = useState<string | null>(null);
  const [versionCreated, setVersionCreated] = useState(false);
  const resourceState = reportEditorResourceState(
    Boolean(reportQuery.data),
    reportQuery.isError,
    reportQuery.isPending,
  );

  async function createVersion() {
    setVersionError(null);
    setVersionCreated(false);
    try {
      await createReportVersion.mutateAsync(reportId);
      setVersionCreated(true);
    } catch (error_) {
      setVersionError(
        error_ instanceof Error ? error_.message : String(error_),
      );
    }
  }

  if (resourceState !== "ready" || !reportQuery.data)
    return (
      <section className="report-editor-page">
        <ReportEditorResourceState
          onRetry={() => void reportQuery.refetch()}
          state={resourceState === "ready" ? "unavailable" : resourceState}
        />
      </section>
    );

  const report = reportQuery.data;
  const routeReturnPath = systemReportCreationContext(null, {
    systemId,
    workspaceId: routeWorkspaceId,
    workspaceName,
  })?.returnPath;
  const returnPath = systemReportReturnPath(
    searchParameters.get("returnTo"),
    routeReturnPath ?? APP_PATHS.workspaceReports(workspaceName),
    Boolean(routeReturnPath),
  );
  return (
    <section className="report-editor-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <h2>{t("ui.workspaceReports.edit")}</h2>
      </div>
      <ReportVersionActions
        error={versionError}
        isCreated={versionCreated}
        isCreating={createReportVersion.isPending}
        onCreate={() => void createVersion()}
        returnPath={returnPath}
      />
      <ReportVersionHistory
        error={reportVersionsQuery.error}
        isLoading={reportVersionsQuery.isPending}
        onRetry={() => void reportVersionsQuery.refetch()}
        versions={reportVersionsQuery.data ?? []}
      />
      <WorkspaceReportForm
        initialReport={report}
        onSave={async (changes) => {
          await updateReport.mutateAsync({
            reportId: report.id,
            report: changes,
          });
          void router.push(returnPath);
        }}
      />
    </section>
  );
}
