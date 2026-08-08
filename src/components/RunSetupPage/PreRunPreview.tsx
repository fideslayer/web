import { Badge, Button, Card, Group, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { SetupReadiness } from "./runSetupSteps";
import type { RunPreview } from "./runSetup";
import { HelpLabel } from "./SetupHelp";

interface Properties { busy: boolean; error: string | null; preview: RunPreview; readiness: SetupReadiness; onStart: () => void; }
export function PreRunPreview({ busy, error, preview, readiness, onStart }: Properties) {
  const { t } = useTranslation();
  const canSave = readiness.environment && readiness.mission && !busy;
  return <Card className="setup-preview run-receipt" padding="lg" radius="md" withBorder>
    <Stack gap="md">
      <Group justify="space-between"><Stack gap={0}><Text c="dimmed" fw={700} size="xs" tt="uppercase">Flow summary</Text><Text component="h2" fw={700} size="xl">{t("wf.setup.ready")}</Text></Stack><Badge color={canSave ? "fidesBlue" : "gray"} variant="light">{canSave ? t("wf.setup.ready") : "Incomplete"}</Badge></Group>
      <Stack gap="xs"><Text fw={700}>{t("wf.setup.system")}</Text><Text>{preview.environment}</Text><Text fw={700}>{t("wf.setup.mission")}</Text><Text>{preview.mission}</Text><Text fw={700}>{t("wf.setup.agentCount")}</Text><Text>{preview.agentCount ?? t("wf.setup.agentCount")}</Text></Stack>
      <Stack gap="xs"><Text fw={700}>{t("wf.setup.report")}</Text>{preview.questions.map((item) => <Text key={item}>• {item}</Text>)}</Stack>
      {error ? <Text c="red" role="alert">{error}</Text> : null}
      <Button disabled={!canSave} loading={busy} onClick={onStart} type="button">Save Flow</Button>
      <Text c="dimmed" size="sm"><HelpLabel help="A Change belongs to a Validation, not to the reusable Flow.">This saves a reusable Flow. Choose a Change when you create a Validation.</HelpLabel></Text>
    </Stack>
  </Card>;
}
