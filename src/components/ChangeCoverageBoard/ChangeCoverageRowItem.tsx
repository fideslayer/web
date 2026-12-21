import {
  Badge,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
} from "@mantine/core";
import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.

import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import type { ChangeCoverageRow } from "./changeCoverage";

type Props = {
  flowPath?: (flowId: string) => string;
  row: ChangeCoverageRow;
  onOpenRun: (runId: string) => void;
  onStartRun: (flowId: string) => Promise<void>;
  pendingFlowId: string | null;
};

export function ChangeCoverageRowItem({
  flowPath,
  row,
  onOpenRun,
  onStartRun,
  pendingFlowId,
}: Props) {
  const { t } = useTranslation();
  return (
    <li className="change-coverage-row">
      <Paper
        bg="var(--fl-color-paper)"
        c="var(--fl-color-ink)"
        p="md"
        radius={0}
      >
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" verticalSpacing="sm">
          <Stack gap={4}>
            <Badge
              c={coverageStateColor(row.state)}
              px={0}
              size="sm"
              tt="none"
              variant="transparent"
            >
              {coverageStateLabel(row.state, t)}
            </Badge>
            <Text
              component={Link}
              fw={600}
              // screenshot-policy: nonvisual-navigation-rewire
              href={flowPath?.(row.flow.id) ?? APP_PATHS.flow(row.flow.id)}
            >
              {row.flow.name}
            </Text>
            <Text c="var(--fl-color-muted)" size="sm">
              {t(row.reason.key, row.reason.variables)}
            </Text>
          </Stack>

          <Stack component="dl" gap={4} m={0}>
            <CoverageDetail
              label={t("ui.flow.instructions")}
              value={row.flow.instructions || t("ui.coverage.missing")}
            />
            <CoverageDetail
              label={t("ui.coverage.latestRun")}
              value={row.latestRun?.id ?? t("ui.coverage.none")}
            />
          </Stack>

          <Group align="center" justify="flex-end">
            <CoverageActionButton
              row={row}
              onOpenRun={onOpenRun}
              onStartRun={onStartRun}
              pendingFlowId={pendingFlowId}
            />
          </Group>
        </SimpleGrid>
      </Paper>
    </li>
  );
}
function CoverageDetail({ label, value }: { label: string; value: string }) {
  return (
    <Group align="flex-start" gap="xs" wrap="nowrap">
      <Text component="dt" c="var(--fl-color-muted)" size="sm" w={96}>
        {label}
      </Text>
      <Text component="dd" m={0} size="sm" style={{ overflowWrap: "anywhere" }}>
        {value}
      </Text>
    </Group>
  );
}
function coverageStateColor(state: ChangeCoverageRow["state"]) {
  return {
    needs_run: "var(--fl-color-ink)",
    running: "var(--fl-color-running)",
    ready_for_decision: "var(--fl-color-go)",
    blocked: "var(--fl-color-nogo)",
    stale: "var(--fl-color-amber)",
    accepted: "var(--fl-color-go)",
  }[state];
}
function coverageStateLabel(
  state: ChangeCoverageRow["state"],
  t: ReturnType<typeof useTranslation>["t"],
) {
  return {
    needs_run: t("ui.coverage.state.needsRun"),
    running: t("ui.coverage.state.running"),
    ready_for_decision: t("ui.coverage.state.ready"),
    blocked: t("ui.coverage.state.blocked"),
    stale: t("ui.coverage.state.stale"),
    accepted: t("ui.coverage.state.accepted"),
  }[state];
}

function CoverageActionButton({
  row,
  onOpenRun,
  onStartRun,
  pendingFlowId,
}: Props) {
  const { t } = useTranslation();

  if (row.action === "start" || row.action === "retry") {
    return (
      <Button
        disabled={pendingFlowId !== null}
        loading={pendingFlowId === row.flow.id}
        variant={row.action === "retry" ? "default" : "filled"}
        onClick={() => void onStartRun(row.flow.id)}
      >
        {t(row.action === "retry" ? "ui.coverage.retry" : "ui.coverage.start")}
      </Button>
    );
  }

  const latestRun = row.latestRun;
  if (latestRun && row.action === "open_result") {
    return (
      <Button variant="default" onClick={() => onOpenRun(latestRun.id)}>
        {t("ui.coverage.open")}
      </Button>
    );
  }

  return null;
}
