import { Stack, Text, Textarea } from "@mantine/core";
import { useEffect, useId, useState } from "react";
import { useTranslation } from "../../i18n";
import { FlowReferenceSuggestions } from "../MarkdownEditor/FlowReferenceSuggestions";
import {
  matchingFlowReferences,
  replaceTrailingFlowReference,
  trailingFlowReferenceQuery,
} from "../MarkdownEditor/flow-reference/flow-reference-autocomplete";
import {
  FLOW_INSTRUCTIONS_LAYOUT,
  FLOW_INSTRUCTIONS_MAX_ROWS,
  flowInstructionsPreviewText,
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "./instructions-budget/flow-instructions-budget";

type FlowInstructionsFieldProps = {
  id?: string;
  error?: string | null;
  value: string;
  onChange: (value: string) => void;
  flowReferenceNames?: readonly string[];
};

/** Flow-only source editor: never truncates pasted or existing instructions. */
export function FlowInstructionsField({
  value,
  id: suppliedId,
  error,
  onChange,
  flowReferenceNames = [],
}: FlowInstructionsFieldProps) {
  const { t } = useTranslation();
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  const [rows, setRows] = useState<number | null>(null);
  const query = trailingFlowReferenceQuery(value);
  const names =
    query === null ? [] : matchingFlowReferences(flowReferenceNames, query);

  useEffect(() => {
    let active = true;
    void prepareFlowInstructionsLayout()
      .then(() => {
        if (active) setRows(measureFlowInstructions(value));
      })
      .catch(() => {
        if (active) setRows(null);
      });
    return () => {
      active = false;
    };
  }, [value]);

  return (
    <Stack gap="xs">
      <Textarea
        id={id}
        dir="auto"
        label={t("ui.flow.instructions")}
        error={error}
        description={t("ui.flow.budgetHelp")}
        aria-describedby={`${id}-preview-label ${id}-count`}
        styles={{
          input: {
            ...FLOW_INSTRUCTIONS_LAYOUT,
            outline:
              "var(--fl-stroke-width-default) solid var(--mantine-color-default-border)",
          },
          description: {
            color: "var(--fl-color-text-muted)",
          },
        }}
        autosize
        minRows={6}
        maxRows={20}
        required
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      <FlowReferenceSuggestions
        ariaLabel={t("ui.flow.instructions")}
        names={names}
        onSelect={(name) => onChange(replaceTrailingFlowReference(value, name))}
      />
      <Text id={`${id}-preview-label`} size="sm" fw={500}>
        {t("ui.flow.budgetPreview")}
      </Text>
      <div
        data-testid="flow-instructions-preview"
        dir="auto"
        style={FLOW_INSTRUCTIONS_LAYOUT}
      >
        {flowInstructionsPreviewText(value)}
      </div>
      <Text
        id={`${id}-count`}
        size="sm"
        c={
          rows !== null && rows > FLOW_INSTRUCTIONS_MAX_ROWS ? "red" : undefined
        }
        role="status"
      >
        {rows === null
          ? t("ui.flow.budgetCounting")
          : t("ui.flow.budgetCount", { count: String(rows) })}
      </Text>
    </Stack>
  );
}
