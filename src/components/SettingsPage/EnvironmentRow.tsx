import { Button, Card, Group, Stack, Text, TextInput } from "@mantine/core";
import type { EnvironmentRef } from "../../api";
import { environmentKey } from "../../environmentRef";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { useTranslation } from "../../i18n";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

interface EnvironmentRowProps {
  environment: EnvironmentPromptDraft;
  index: number;
  isSelected: boolean;
  removeDisabled: boolean;
  onRemove: (reference: EnvironmentRef) => void;
  onSelect: (reference: EnvironmentRef) => void;
  onUpdate: (
    reference: EnvironmentRef,
    patch: Partial<EnvironmentPromptDraft>,
  ) => void;
}

export function EnvironmentRow({
  environment,
  index,
  isSelected,
  removeDisabled,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentRowProps) {
  const { t } = useTranslation();
  const environmentLabel = `${t("ui.env.environment")} ${index + 1}`;
  return (
    <Card
      withBorder
      shadow={isSelected ? "sm" : undefined}
      onFocus={() => onSelect(environment.reference)}
    >
      <Stack gap="sm">
        <Group justify="space-between">
          <div>
            <Text size="xs" c="dimmed">
              {environmentLabel}
            </Text>
            <Text fw={600}>
              {environmentKey(environment.reference) || t("ui.env.none")}
            </Text>
          </div>
          <Button
            color="red"
            disabled={removeDisabled}
            variant="subtle"
            onClick={() => onRemove(environment.reference)}
          >
            {t("wf.settings.removeEnvironment")}
          </Button>
        </Group>
        <TextInput
          label={t("wf.settings.environmentName")}
          value={environment.reference.key}
          onChange={(event) =>
            onUpdate(environment.reference, {
              reference: {
                ...environment.reference,
                key: event.target.value,
              },
            })
          }
        />
        <label>
          {t("wf.settings.initialPrompt")}
          <MarkdownEditor
            ariaLabel={t("wf.settings.initialPrompt")}
            minRows={4}
            value={environment.prompt}
            onChange={(prompt) => onUpdate(environment.reference, { prompt })}
          />
        </label>
      </Stack>
    </Card>
  );
}
