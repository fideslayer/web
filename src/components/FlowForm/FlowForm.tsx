import { Alert, Select, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import type { Flow } from "../../api";
import {
  useCreateFlowMutation,
  useSystemReportsQuery,
} from "../../app/queries/flowsAndRuns";
import { flowInstructionErrorMessage } from "./instructions-budget/flow-instructions-error";
import { useTranslation } from "../../i18n";
import type { SystemRecord } from "../../system-records/systems";
import { FidesButton } from "../FidesButton/FidesButton";
import { FlowReportSelector } from "../FlowReportSelector/FlowReportSelector";
import { FlowInstructionsField } from "./FlowInstructionsField";
import {
  FLOW_INSTRUCTIONS_MAX_ROWS,
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "./instructions-budget/flow-instructions-budget";
import { useFlowReportSelection } from "./hooks/use-flow-report-selection";
import { useSystemFlowReferenceNames } from "./hooks/useSystemFlowReferenceNames";

type FlowFormProperties = {
  onCreated: (flow: Flow) => Promise<void> | void;
  selectedSystemId?: string | null;
  selectedReportId?: string;
  systemRecords: SystemRecord[];
};

export function FlowForm({
  onCreated,
  selectedSystemId,
  selectedReportId,
  systemRecords,
}: FlowFormProperties) {
  const { t } = useTranslation();
  const createFlowMutation = useCreateFlowMutation();
  const [systemId, setSystemId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const flowReferenceNames = useSystemFlowReferenceNames(systemId);
  const systemReportsQuery = useSystemReportsQuery(systemId);
  const { reportIds, setReportIds } = useFlowReportSelection(
    systemId,
    systemReportsQuery.data,
    selectedReportId,
  );

  useEffect(() => {
    setSystemId((current) => {
      if (systemRecords.some((system) => system.id === current)) return current;
      if (
        selectedSystemId &&
        systemRecords.some((system) => system.id === selectedSystemId)
      ) {
        return selectedSystemId;
      }
      return systemRecords[0]?.id ?? "";
    });
  }, [selectedSystemId, systemRecords]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await prepareFlowInstructionsLayout();
      if (measureFlowInstructions(instructions) > FLOW_INSTRUCTIONS_MAX_ROWS) {
        setError(t("ui.flow.budgetError"));
        return;
      }
      const flow = await createFlowMutation.mutateAsync({
        system_id: systemId,
        name: nameFromPrompt(instructions),
        instructions,
        report_ids: reportIds,
      });
      setInstructions("");
      setReportIds([]);
      notifications.show({ color: "teal", message: t("ui.flow.created") });
      await onCreated(flow);
    } catch (error_) {
      setError(flowInstructionErrorMessage(error_, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <Stack>
        <Text fw={600} size="lg">
          {t("ui.flow.new")}
        </Text>
        <FlowInstructionsField
          id="flow-prompt"
          flowReferenceNames={flowReferenceNames}
          error={error === t("ui.flow.budgetError") ? error : null}
          value={instructions}
          onChange={(value) => {
            setInstructions(value);
            setError(null);
          }}
        />
        <Select
          data={systemRecords.map((system) => ({
            value: system.id,
            label: system.name,
          }))}
          id="flow-system"
          label={t("ui.systemsOverview.system")}
          required
          value={systemId}
          onChange={(value) => setSystemId(value ?? "")}
        />
        <FlowReportSelector
          isLoading={systemReportsQuery.isPending}
          isUnavailable={systemReportsQuery.isError}
          reportIds={reportIds}
          reports={systemReportsQuery.data ?? []}
          onRetry={() => void systemReportsQuery.refetch()}
          onChange={setReportIds}
        />
        {systemRecords.length === 0 ? (
          <Text className="muted">
            {t("ui.systemsOverview.emptyDescription")}
          </Text>
        ) : null}
        {error ? (
          <Alert color="red" role="alert">
            {error}
          </Alert>
        ) : null}
        <FidesButton
          disabled={busy || systemRecords.length === 0}
          loading={busy}
          type="submit"
        >
          {busy ? t("ui.flow.creating") : t("ui.flow.create")}
        </FidesButton>
      </Stack>
    </form>
  );
}

function nameFromPrompt(prompt: string) {
  return prompt.trim().slice(0, 40);
}
