import { Button, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "../../i18n";

type ReportCatalogSearchControlsProps = {
  hasMatches: boolean;
  hasReports: boolean;
  onQueryChange: (query: string) => void;
  query: string;
};

export function ReportCatalogSearchControls({
  hasMatches,
  hasReports,
  onQueryChange,
  query,
}: ReportCatalogSearchControlsProps) {
  const { t } = useTranslation();

  if (!hasReports) return null;

  return (
    <>
      <TextInput
        label={t("ui.workspaceReports.search")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.workspaceReports.searchPlaceholder")}
        value={query}
      />
      {!hasMatches ? (
        <Paper className="empty" withBorder p="xl" role="status">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.searchEmpty")}</Text>
            <Button onClick={() => onQueryChange("")} variant="light">
              {t("ui.workspaceReports.clearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}
