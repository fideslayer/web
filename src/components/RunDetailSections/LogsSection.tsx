import { Button, NativeSelect, Stack, Text, TextInput } from "@mantine/core";
import { useId, useRef, useState } from "react";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import { filterRunLogs, type RunLogSeverity } from "./filter-run-logs";

const severityOptions = ["all", "error", "warning"] as const;

export function LogsSection({
  devMode = false,
  isKubernetesRuntime = false,
  logs,
}: {
  devMode?: boolean;
  isKubernetesRuntime?: boolean;
  logs: string[];
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState<RunLogSeverity>("all");
  const input = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const filteredLogs = filterRunLogs(logs, query, severity);
  const hasFilters = query.length > 0 || severity !== "all";

  if (isKubernetesRuntime && !devMode) {
    return (
      <section>
        <h2>
          <HelpLabel help={t("ui.report.evidenceDetails")}>
            {t("ui.report.evidenceDetails")}
          </HelpLabel>
        </h2>
        <p className="muted-copy">{t("ui.report.manualActions")}</p>
      </section>
    );
  }

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <Stack gap="sm">
        <TextInput
          ref={input}
          type="search"
          label={t("ui.runLogs.search")}
          description={t("ui.runLogs.description")}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          aria-controls={resultsId}
        />
        <NativeSelect
          data={severityOptions.map((value) => ({
            value,
            label: t(`ui.runLogs.severity.${value}`),
          }))}
          label={t("ui.runLogs.severity")}
          value={severity}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (value === "all" || value === "error" || value === "warning") {
              setSeverity(value);
            }
          }}
          aria-controls={resultsId}
        />
        <Text role="status" aria-live="polite">
          {logs.length === 0
            ? t("ui.runLogs.empty")
            : filteredLogs.length === 0
              ? t("ui.runLogs.noMatches")
              : t("ui.runLogs.count", {
                  visible: String(filteredLogs.length),
                  total: String(logs.length),
                })}
        </Text>
        {hasFilters ? (
          <Button
            variant="light"
            w="fit-content"
            onClick={() => {
              setQuery("");
              setSeverity("all");
              input.current?.focus();
            }}
          >
            {t("ui.runLogs.clear")}
          </Button>
        ) : null}
        <div id={resultsId}>
          {filteredLogs.length > 0 ? (
            <p className="report" dir="auto">
              {filteredLogs.join("\n")}
            </p>
          ) : null}
        </div>
      </Stack>
    </section>
  );
}
