import { Button, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useTranslation } from "../../../../i18n";

type FlowCatalogSearchControlsProps = {
  hasFlows: boolean;
  hasMatches: boolean;
  onQueryChange: (query: string) => void;
  query: string;
};

export function FlowCatalogSearchControls({
  hasFlows,
  hasMatches,
  onQueryChange,
  query,
}: FlowCatalogSearchControlsProps) {
  const { t } = useTranslation();

  if (!hasFlows) return null;

  return (
    <>
      <TextInput
        label={t("ui.system.flowsSearch")}
        maxLength={200}
        onChange={(event) => onQueryChange(event.currentTarget.value)}
        placeholder={t("ui.system.flowsSearchPlaceholder")}
        value={query}
      />
      {!hasMatches ? (
        <Paper className="empty" p="xl" role="status" withBorder>
          <Stack align="flex-start">
            <Text>{t("ui.system.flowsSearchEmpty")}</Text>
            <Button onClick={() => onQueryChange("")} variant="light">
              {t("ui.system.flowsClearSearch")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </>
  );
}
