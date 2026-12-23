import { Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { useTranslation } from "../../../i18n";
import {
  useFlowQuery,
  useSystemReportsQuery,
} from "../../queries/flowsAndRuns";
import { FlowMermaidAction } from "./mermaid/FlowMermaidAction";
import { FlowDiagram } from "./FlowDiagram";
import { FlowEditorFields } from "./FlowEditorFields";
import { useFlowEditorActions } from "./use-flow-editor-actions";
import { FlowResourceState } from "./FlowResourceState";
import { FlowRunAction } from "./FlowRunAction";
import { FlowSaveFeedback } from "./feedback/FlowSaveFeedback";
import { useFlowEditorReturnPath } from "./hooks/use-flow-editor-return-path";
export function FlowPage() {
  const { t } = useTranslation();
  const { flowId = "", workspaceName } =
    useParams<Record<string, string>>() ?? {};
  const router = useRouter();
  const flowQuery = useFlowQuery(flowId);
  const [name, setName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [reportIds, setReportIds] = useState<string[]>([]);
  const systemReportsQuery = useSystemReportsQuery(flowQuery.data?.system_id);
  const systemId = flowQuery.data?.system_id;
  const returnPath = useFlowEditorReturnPath(workspaceName, systemId);
  const {
    error,
    setError,
    versionCreated,
    submit,
    createVersion,
    isSaving,
    isCreatingVersion,
  } = useFlowEditorActions({
    flowId,
    name,
    instructions,
    originalInstructions: flowQuery.data?.instructions,
    reportIds,
    onSaved: () => {
      void router.push(returnPath);
    },
  });
  const savedName = flowQuery.data?.name;
  const savedInstructions = flowQuery.data?.instructions;
  const savedReportIds = flowQuery.data?.report_ids;
  useEffect(() => {
    if (savedName !== undefined) setName(savedName);
  }, [flowId, savedName]);
  useEffect(() => {
    if (savedInstructions !== undefined) setInstructions(savedInstructions);
  }, [flowId, savedInstructions]);
  useEffect(() => {
    if (savedReportIds) setReportIds(savedReportIds);
  }, [flowId, savedReportIds]);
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
      <FlowMermaidAction flowId={flowId} />
      <FlowDiagram source={flowQuery.data.mermaid_flowchart} />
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
            onChangeName={setName}
            onChangeReportIds={(nextReportIds) => {
              setReportIds(nextReportIds);
            }}
            onChangeInstructions={(nextInstructions) => {
              setInstructions(nextInstructions);
              setError(null);
            }}
            onRetryReports={() => void systemReportsQuery.refetch()}
            reportIds={reportIds}
            reports={systemReportsQuery.data ?? []}
            instructionsError={
              error === t("ui.flow.budgetError") ? error : null
            }
            instructions={instructions}
          />
          <FlowSaveFeedback error={error} versionCreated={versionCreated} />
          {systemId ? (
            <FlowRunAction
              flowId={flowId}
              systemId={systemId}
              workspaceName={workspaceName}
            />
          ) : null}
          <Group>
            <FidesButton
              loading={isCreatingVersion}
              type="button"
              variant="default"
              onClick={() => void createVersion()}
            >
              {t("ui.flow.createVersion")}
            </FidesButton>
            <FidesButton loading={isSaving} type="submit">
              {t("ui.flow.save")}
            </FidesButton>
          </Group>
        </Stack>
      </Paper>
    </Stack>
  );
}
