import { Button, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "../../../../i18n";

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
        label={t("ui.system.reportsSearch")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.system.reportsSearchPlaceholder")}
        value={query}
      />
      {!hasMatches ? (
        <Paper className="empty" p="xl" role="status" withBorder>
          <Stack align="flex-start">
            <Text>{t("ui.system.reportsSearchEmpty")}</Text>
            <Button onClick={() => onQueryChange("")} variant="light">
              {t("ui.system.reportsClearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}
