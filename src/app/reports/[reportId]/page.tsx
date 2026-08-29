import { Alert, Button, Stack, Text } from "@mantine/core";
import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { systemReportReturnPath } from "../../system-report-navigation";
import {
  useCreateReportVersionMutation,
  useUpdateWorkspaceReportMutation,
  useWorkspaceReportQuery,
} from "../../queries/workspaceReports";
import { useWorkspaceReportScope } from "../workspace-report-scope";

export function EditReportPage() {
  const { reportId = "" } = useParams();
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const reportQuery = useWorkspaceReportQuery(workspaceId, reportId);
  const updateReport = useUpdateWorkspaceReportMutation(workspaceId);
  const createReportVersion = useCreateReportVersionMutation(workspaceId);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParameters] = useSearchParams();
  const [versionError, setVersionError] = useState<string | null>(null);
  const [versionCreated, setVersionCreated] = useState(false);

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

  if (reportQuery.error)
    return (
      <section className="report-editor-page">
        <p className="error" role="alert">
          {reportQuery.error instanceof Error
            ? reportQuery.error.message
            : String(reportQuery.error)}
        </p>
      </section>
    );
  if (!reportQuery.data)
    return (
      <section className="report-editor-page">
        <p>{t("ui.workspaceReports.loading")}</p>
      </section>
    );

  const report = reportQuery.data;
  const returnPath = systemReportReturnPath(
    searchParameters.get("returnTo"),
    APP_PATHS.workspaceReports(workspaceName),
  );
  return (
    <section className="report-editor-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <h2>{t("ui.workspaceReports.edit")}</h2>
      </div>
      <Stack align="flex-start" gap="xs">
        <Button component={Link} to={returnPath} variant="subtle">
          {t("ui.workspaceReports.backToReports")}
        </Button>
        <FidesButton
          loading={createReportVersion.isPending}
          type="button"
          variant="default"
          onClick={() => void createVersion()}
        >
          {t("ui.workspaceReports.createVersion")}
        </FidesButton>
        {versionCreated ? (
          <Text c="green">{t("ui.workspaceReports.versionCreated")}</Text>
        ) : null}
        {versionError ? (
          <Alert color="red" role="alert">
            {versionError}
          </Alert>
        ) : null}
      </Stack>
      <WorkspaceReportForm
        initialReport={report}
        onSave={async (changes) => {
          await updateReport.mutateAsync({
            reportId: report.id,
            report: changes,
          });
          void navigate(returnPath);
        }}
      />
    </section>
  );
}
