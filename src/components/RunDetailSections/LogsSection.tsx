import { Button, Stack, Text, TextInput } from "@mantine/core";
import { useId, useRef, useState } from "react";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import { filterRunLogs } from "./filter-run-logs";
import { RunLogsDownload } from "./RunLogsDownload";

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
  const input = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const filteredLogs = filterRunLogs(logs, query);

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
        <RunLogsDownload
          logs={logs}
          matchingLogs={filteredLogs}
          query={query}
        />
        {query.length > 0 ? (
          <Button
            variant="light"
            w="fit-content"
            onClick={() => {
              setQuery("");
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
