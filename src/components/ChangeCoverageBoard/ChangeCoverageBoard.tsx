import { Paper, Stack, Text, Title } from "@mantine/core";

import type { Flow, Run } from "../../api";
import { useTranslation } from "../../i18n";
import { deriveCoverageRows } from "./changeCoverage";
import { ChangeCoverageRowItem } from "./ChangeCoverageRowItem";
import "./change-coverage.css";
import { ReleaseCoverageSummary } from "./ReleaseCoverageSummary";

export function ChangeCoverageBoard({
  flows,
  runs,
  onOpenRun,
  onStartRun,
}: {
  flows: Flow[];
  runs: Run[];
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => void;
}) {
  const { t } = useTranslation();
  const rows = deriveCoverageRows(flows, runs);

  if (rows.length === 0) {
    return (
      <Paper
        component="section"
        aria-labelledby="change-coverage-empty-title"
        className="change-coverage-empty"
        p="lg"
        radius="md"
        withBorder
      >
        <Stack gap="xs">
          <Title id="change-coverage-empty-title" order={2}>
            {t("ui.coverage.emptyTitle")}
          </Title>
          <Text c="dimmed">{t("ui.coverage.emptyDescription")}</Text>
        </Stack>
      </Paper>
    );
  }

  return (
    <Stack
      component="section"
      aria-labelledby="change-coverage-title"
      className="change-coverage-board"
      gap="md"
    >
      <Stack gap={4}>
        <Text c="var(--text)" fw={700} size="xs" tt="uppercase">
          {t("ui.coverage.eyebrow")}
        </Text>
        <Title id="change-coverage-title" order={2}>
          {t("ui.coverage.title")}
        </Title>
      </Stack>
      <ReleaseCoverageSummary rows={rows} />
      <Stack component="ul" className="change-coverage-list" gap="sm">
        {rows.map((row) => (
          <ChangeCoverageRowItem
            key={row.flow.id}
            onOpenRun={onOpenRun}
            onStartRun={onStartRun}
            row={row}
          />
        ))}
      </Stack>
    </Stack>
  );
}
