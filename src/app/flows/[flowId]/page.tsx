import { Alert, Group, Paper, Stack, Text, Title } from "@mantine/core";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { useTranslation } from "../../../i18n";
import {
  useCreateFlowVersionMutation,
  useFlowQuery,
  useSystemReportsQuery,
  useUpdateFlowMutation,
} from "../../queries/flowsAndRuns";
import { FlowEditorFields } from "./FlowEditorFields";
import { FlowSaveFeedback } from "./FlowSaveFeedback";

export function FlowPage() {
  const { t } = useTranslation();
  const flowId = useParams().flowId ?? "";
  const flowQuery = useFlowQuery(flowId);
  const createFlowVersionMutation = useCreateFlowVersionMutation();
  const updateFlowMutation = useUpdateFlowMutation();
  const [name, setName] = useState("");
  const [skill, setSkill] = useState("");
  const [reportIds, setReportIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [versionCreated, setVersionCreated] = useState(false);
  const systemReportsQuery = useSystemReportsQuery(flowQuery.data?.system_id);

  useEffect(() => {
    if (!flowQuery.data) return;
    setName(flowQuery.data.name);
    setSkill(flowQuery.data.skill);
    setReportIds(flowQuery.data.report_ids);
  }, [flowQuery.data]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    try {
      await updateFlowMutation.mutateAsync({
        flowId,
        name,
        skill,
        report_ids: reportIds,
      });
      setSaved(true);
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

  if (flowQuery.isLoading) {
    return <Text className="muted">{t("ui.flow.loading")}</Text>;
  }
  if (flowQuery.error || !flowQuery.data) {
    return (
      <Alert color="red" role="alert">
        {String(flowQuery.error ?? t("ui.flow.notFound"))}
      </Alert>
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
            name={name}
            onChangeName={(nextName) => {
              setName(nextName);
              setSaved(false);
            }}
            onChangeReportIds={(nextReportIds) => {
              setReportIds(nextReportIds);
              setSaved(false);
            }}
            onChangeSkill={(nextSkill) => {
              setSkill(nextSkill);
              setSaved(false);
            }}
            reportIds={reportIds}
            reports={systemReportsQuery.data ?? []}
            skill={skill}
          />
          <FlowSaveFeedback
            error={error}
            saved={saved}
            versionCreated={versionCreated}
          />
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
