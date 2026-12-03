import {
  Alert,
  Button,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import type { ImmutableVersionRecord } from "../../../apiTypes";
import { useTranslation } from "../../../i18n";
import {
  formatReportVersionTimestamp,
  sortReportVersions,
} from "./report-version-history";

type ReportVersionHistoryProps = {
  error: unknown;
  isLoading: boolean;
  onRetry: () => void;
  versions: ImmutableVersionRecord[];
};

export function ReportVersionHistory({
  error,
  isLoading,
  onRetry,
  versions,
}: ReportVersionHistoryProps) {
  const { locale, t } = useTranslation();

  return (
    <section aria-labelledby="report-version-history-title">
      <Stack gap="xs">
        <div>
          <Title id="report-version-history-title" order={3}>
            {t("ui.workspaceReports.versionHistory")}
          </Title>
          <Text size="sm">
            {t("ui.workspaceReports.versionHistoryDescription")}
          </Text>
        </div>
        {isLoading ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text>{t("ui.workspaceReports.versionHistoryLoading")}</Text>
          </Group>
        ) : null}
        {error ? (
          <Alert
            color="red"
            role="alert"
            title={t("ui.workspaceReports.versionHistoryLoadFailed")}
          >
            <Stack align="flex-start" gap="xs">
              <Text>
                {t("ui.workspaceReports.versionHistoryLoadFailedDescription")}
              </Text>
              <Button onClick={onRetry} variant="light">
                {t("ui.workspaceReports.retry")}
              </Button>
            </Stack>
          </Alert>
        ) : null}
        {!isLoading && !error && versions.length === 0 ? (
          <Text>{t("ui.workspaceReports.versionHistoryEmpty")}</Text>
        ) : null}
        {!isLoading && !error && versions.length > 0 ? (
          <ol>
            {sortReportVersions(versions).map((version) => (
              <li key={version.id}>
                <Text fw={600}>
                  {t("ui.workspaceReports.versionNumber", {
                    version: String(version.version),
                  })}
                </Text>
                <Text size="sm">
                  <time dateTime={version.created_at}>
                    {t("ui.workspaceReports.versionCreatedAt", {
                      createdAt: formatReportVersionTimestamp(
                        version.created_at,
                        locale,
                      ),
                    })}
                  </time>
                </Text>
              </li>
            ))}
          </ol>
        ) : null}
      </Stack>
    </section>
  );
}
