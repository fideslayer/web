import { Alert, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { useTranslation } from "../../../i18n";
import {
  useFlowQuery,
  useUpdateFlowMutation,
} from "../../queries/flowsAndRuns";

export function FlowPage() {
  const { t } = useTranslation();
  const flowId = useParams().flowId ?? "";
  const flowQuery = useFlowQuery(flowId);
  const updateFlowMutation = useUpdateFlowMutation();
  const [name, setName] = useState("");
  const [skill, setSkill] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!flowQuery.data) return;
    setName(flowQuery.data.name);
    setSkill(flowQuery.data.skill);
  }, [flowQuery.data]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await updateFlowMutation.mutateAsync({ flowId, name, skill });
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  }

  if (flowQuery.isLoading)
    return <Text c="gray.7">{t("ui.flow.loading")}</Text>;
  if (flowQuery.error || !flowQuery.data)
    return (
      <Alert color="red" role="alert">
        {String(flowQuery.error ?? t("ui.flow.notFound"))}
      </Alert>
    );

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
          <TextInput
            label={t("ui.flow.name")}
            required
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
          />
          <TextInput
            label={t("ui.flow.skill")}
            required
            value={skill}
            onChange={(event) => setSkill(event.currentTarget.value)}
          />
          {error ? (
            <Alert color="red" role="alert">
              {error}
            </Alert>
          ) : null}
          <FidesButton loading={updateFlowMutation.isPending} type="submit">
            {t("ui.flow.save")}
          </FidesButton>
        </Stack>
      </Paper>
    </Stack>
  );
}
