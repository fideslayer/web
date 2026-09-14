import { Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { useTranslation } from "../../../i18n";
import {
  useCreateFlowVersionMutation,
  useFlowQuery,
  useSystemReportsQuery,
  useUpdateFlowMutation,
} from "../../queries/flowsAndRuns";
import { FlowEditorFields } from "./FlowEditorFields";
import { FlowResourceState } from "./FlowResourceState";
import { FlowRunAction } from "./FlowRunAction";
import { FlowSaveFeedback } from "./FlowSaveFeedback";
import { FlowVersionHistorySection } from "./FlowVersionHistory";
import { useFlowEditorReturnPath } from "./use-flow-editor-return-path";
export function FlowPage() {
  const { t } = useTranslation();
  const { flowId = "", workspaceName } =
    useParams<Record<string, string>>() ?? {};
  const router = useRouter();
  const flowQuery = useFlowQuery(flowId);

  const createFlowVersionMutation = useCreateFlowVersionMutation();
  const updateFlowMutation = useUpdateFlowMutation();
  const [name, setName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [reportIds, setReportIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [versionCreated, setVersionCreated] = useState(false);
  const systemReportsQuery = useSystemReportsQuery(flowQuery.data?.system_id);
  const systemId = flowQuery.data?.system_id;
  const returnPath = useFlowEditorReturnPath(workspaceName, systemId);
  useEffect(() => {
    if (!flowQuery.data) return;
    setName(flowQuery.data.name);
    setInstructions(flowQuery.data.instructions);
    setReportIds(flowQuery.data.report_ids);
  }, [flowQuery.data]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await updateFlowMutation.mutateAsync({
        flowId,
        name,
        instructions,
        report_ids: reportIds,
      });
      void router.push(returnPath);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  }
  async function createVersion() {
    setError(null);
    setVersionCreated(false);
    try {
      await createFlowVersionMutation.mutateAsync(flowId);
      setVersionCreated(true);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  }
  if (flowQuery.isPending || flowQuery.isError || !flowQuery.data) {
    return (
      <FlowResourceState
        isError={flowQuery.isError}
        isFetching={flowQuery.isFetching}
        isMissing={!flowQuery.data}
        isPending={flowQuery.isPending}
        onRetry={() => void flowQuery.refetch()}
      />
    );
  }
  return (
    <Stack
      component="section"
      className="new-flow-page"
      aria-labelledby="flow-page-title"
    >
      <Stack className="page-header" gap="xs">
        <Text className="eyebrow" size="sm">
          {t("ui.flow.new")}
        </Text>
        <Title id="flow-page-title" order={2}>
          {flowQuery.data.name}
        </Title>
        <Button
          component={Link}
          href={returnPath}
          variant="subtle"
          w="fit-content"
        >
          {t("ui.flow.backToFlows")}
        </Button>
      </Stack>
      <Paper
        component="form"
        p="md"
        withBorder
        onSubmit={(event) => void submit(event)}
      >
        <Stack>
          <FlowEditorFields
            isLoadingReports={systemReportsQuery.isLoading}
            isReportsUnavailable={systemReportsQuery.isError}
            name={name}
            onChangeName={(nextName) => setName(nextName)}
            onChangeReportIds={(nextReportIds) => {
              setReportIds(nextReportIds);
            }}
            onChangeInstructions={(nextInstructions) => {
              setInstructions(nextInstructions);
            }}
            onRetryReports={() => void systemReportsQuery.refetch()}
            reportIds={reportIds}
            reports={systemReportsQuery.data ?? []}
            instructions={instructions}
          />
          <FlowSaveFeedback error={error} versionCreated={versionCreated} />
          <FlowVersionHistorySection flowId={flowId} />
          {systemId ? (
            <FlowRunAction
              flowId={flowId}
              systemId={systemId}
              workspaceName={workspaceName}
            />
          ) : null}
          <Group>
            <FidesButton
              loading={createFlowVersionMutation.isPending}
              type="button"
              variant="default"
              onClick={() => void createVersion()}
            >
              {t("ui.flow.createVersion")}
            </FidesButton>
            <FidesButton loading={updateFlowMutation.isPending} type="submit">
              {t("ui.flow.save")}
            </FidesButton>
          </Group>
        </Stack>
      </Paper>
    </Stack>
  );
}
