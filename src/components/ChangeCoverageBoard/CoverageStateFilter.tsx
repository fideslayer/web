import { Button, Group, Select, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import {
  COVERAGE_STATES,
  isCoverageStateFilter,
  type CoverageStateFilter,
} from "./changeCoverage";

type CoverageStateFilterProps = {
  filteredCount: number;
  onStateChange: (state: CoverageStateFilter) => void;
  state: CoverageStateFilter;
  totalCount: number;
};

export function CoverageStateFilter({
  filteredCount,
  onStateChange,
  state,
  totalCount,
}: CoverageStateFilterProps) {
  const { t } = useTranslation();

  return (
    <>
      <Select
        data={[
          { value: "all", label: t("ui.coverage.allStates") },
          ...COVERAGE_STATES.map((coverageState) => ({
            value: coverageState,
            label: coverageStateLabel(coverageState, t),
          })),
        ]}
        label={t("ui.coverage.filterState")}
        onChange={(value) => {
          if (isCoverageStateFilter(value)) onStateChange(value);
        }}
        value={state}
      />
      <Group aria-live="polite" gap="xs" role="status">
        <Text size="sm">
          {t("ui.coverage.resultCount", {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </Text>
        {state !== "all" && filteredCount > 0 ? (
          <Button
            onClick={() => onStateChange("all")}
            size="xs"
            variant="subtle"
          >
            {t("ui.coverage.clearFilter")}
          </Button>
        ) : null}
      </Group>
    </>
  );
}

function coverageStateLabel(
  state: Exclude<CoverageStateFilter, "all">,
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
