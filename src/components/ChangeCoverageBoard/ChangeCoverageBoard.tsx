import { Alert, Button, Paper, Stack, Text, Title } from "@mantine/core";
import { useState } from "react";
import type { ReactNode } from "react";

import type { Flow, Run } from "../../api";
import { useTranslation } from "../../i18n";
import {
  deriveCoverageRows,
  filterCoverageRows,
  type CoverageStateFilter as CoverageStateSelection,
} from "./changeCoverage";
import { ChangeCoverageRowItem } from "./ChangeCoverageRowItem";
import "./change-coverage.css";
import { CoverageStateFilter as CoverageStateFilterControls } from "./CoverageStateFilter";
import { ReleaseCoverageSummary } from "./ReleaseCoverageSummary";
import { startCoverageRun } from "./runStartAction";

export function ChangeCoverageBoard({
  flows,
  runs,
  onOpenRun,
  onStartRun,
  flowPath,
  emptyAction,
  initialCoverageState = "all",
  initialStartFailed = false,
}: {
  flows: Flow[];
  runs: Run[];
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => Promise<void>;
  flowPath?: (flowId: string) => string;
  emptyAction?: ReactNode;
  initialCoverageState?: CoverageStateSelection;
  initialStartFailed?: boolean;
}) {
  const { t } = useTranslation();
  const rows = deriveCoverageRows(flows, runs);
  const [coverageState, setCoverageState] =
    useState<CoverageStateSelection>(initialCoverageState);
  const visibleRows = filterCoverageRows(rows, coverageState);
  const [pendingFlowId, setPendingFlowId] = useState<string | null>(null);
  const [startFailed, setStartFailed] = useState(initialStartFailed);
  const [failedFlowId, setFailedFlowId] = useState<string | null>(null);

  async function handleStartRun(flowId: string) {
    setPendingFlowId(flowId);
    setStartFailed(false);
    setFailedFlowId(null);
    const result = await startCoverageRun(onStartRun, flowId);
    setPendingFlowId(null);
    setStartFailed(!result.ok);
    setFailedFlowId(result.ok ? null : flowId);
  }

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
          <Text c="var(--fl-color-text-default)">
            {t("ui.coverage.emptyDescription")}
          </Text>
          {emptyAction}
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
        <Text
          c="var(--fl-color-text-default)"
          fw={700}
          size="xs"
          tt="uppercase"
        >
          {t("ui.coverage.eyebrow")}
        </Text>
        <Title id="change-coverage-title" order={2}>
          {t("ui.coverage.title")}
        </Title>
      </Stack>
      <ReleaseCoverageSummary rows={rows} />
      <CoverageStateFilterControls
        filteredCount={visibleRows.length}
        onStateChange={setCoverageState}
        state={coverageState}
        totalCount={rows.length}
      />
      {startFailed ? (
        <Alert color="red" role="alert" variant="light">
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.coverage.startFailed")}</Text>
            {failedFlowId ? (
              <Button
                loading={pendingFlowId === failedFlowId}
                onClick={() => void handleStartRun(failedFlowId)}
                variant="light"
              >
                {t("ui.coverage.retry")}
              </Button>
            ) : null}
          </Stack>
        </Alert>
      ) : null}
      {visibleRows.length > 0 ? (
        <Stack component="ul" className="change-coverage-list" gap="sm">
          {visibleRows.map((row) => (
            <ChangeCoverageRowItem
              key={row.flow.id}
              // screenshot-policy: nonvisual-navigation-rewire
              flowPath={flowPath}
              onOpenRun={onOpenRun}
              onStartRun={handleStartRun}
              pendingFlowId={pendingFlowId}
              row={row}
            />
          ))}
        </Stack>
      ) : (
        <Paper className="empty" p="xl" role="status" withBorder>
          <Stack align="flex-start">
            <Text>{t("ui.coverage.filterEmpty")}</Text>
            <Button onClick={() => setCoverageState("all")} variant="light">
              {t("ui.coverage.clearFilter")}
            </Button>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
