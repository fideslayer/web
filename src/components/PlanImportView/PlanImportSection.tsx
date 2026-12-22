import { Badge, Group, Paper, Stack, Text } from "@mantine/core";
import type { TranslationKey } from "../../i18n";
import { useTranslation } from "../../i18n";
import type { WorkspaceImportPlan } from "../../workspace-import/workspaceImportPlan";

type PlanEntry =
  | WorkspaceImportPlan["systems"][number]
  | WorkspaceImportPlan["flows"][number]
  | WorkspaceImportPlan["environments"][number];

const statusPresentation = {
  add: { color: "teal", label: "ui.workspaceImport.add" },
  conflict: { color: "red", label: "ui.workspaceImport.conflict" },
  existing: { color: "gray", label: "ui.workspaceImport.existing" },
  unchanged: { color: "gray", label: "ui.workspaceImport.unchanged" },
  update: { color: "blue", label: "ui.workspaceImport.update" },
} as const satisfies Record<
  PlanEntry["status"],
  { color: string; label: TranslationKey }
>;

function entryName(entry: PlanEntry) {
  return "name" in entry ? entry.name : entry.key;
}

function EntryContext({ entry }: { entry: PlanEntry }) {
  const { t } = useTranslation();
  if (!("systemName" in entry)) return null;
  return (
    <Text c="dimmed" size="xs">
      {entry.systemName}
      {"currentSystemName" in entry && entry.currentSystemName
        ? ` · ${t("ui.workspaceImport.ownerConflict", { system: entry.currentSystemName })}`
        : ""}
    </Text>
  );
}

export function PlanImportSection({
  entries,
  title,
  warnings = [],
}: {
  entries: PlanEntry[];
  title: string;
  warnings?: WorkspaceImportPlan["warnings"];
}) {
  const { t } = useTranslation();
  const isTooLong = (entry: PlanEntry) =>
    "instructions" in entry &&
    warnings.some(
      (warning) =>
        warning.system === entry.systemName && warning.flow === entry.name,
    );
  return (
    <section className="plan-import-section">
      <div className="plan-import-section__heading">
        <h3>{title}</h3>
        <Badge color="gray" radius={0} variant="light">
          {entries.length}
        </Badge>
      </div>
      <Stack gap="xs">
        {entries.length === 0 ? (
          <Text c="dimmed" size="sm">
            {t("ui.workspaceImport.noChanges")}
          </Text>
        ) : (
          entries.map((entry, index) => {
            const presentation = statusPresentation[entry.status];
            return (
              <Paper
                className="plan-import-entry"
                key={`${entryName(entry)}-${index}`}
                p="sm"
                radius={0}
                withBorder
              >
                <div>
                  <Text fw={600} size="sm">
                    {entryName(entry)}
                  </Text>
                  <EntryContext entry={entry} />
                  {"instructions" in entry && entry.instructions ? (
                    <details>
                      <summary>{t("ui.flow.instructions")}</summary>
                      <Text
                        size="sm"
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {entry.instructions}
                      </Text>
                    </details>
                  ) : null}
                </div>
                <Group gap="xs" wrap="nowrap">
                  {isTooLong(entry) ? (
                    <Badge
                      className="plan-import-too-long"
                      color="yellow"
                      radius={0}
                      variant="light"
                    >
                      {t("ui.workspaceImport.tooLong")}
                    </Badge>
                  ) : null}
                  <Badge color={presentation.color} radius={0} variant="light">
                    {t(presentation.label)}
                  </Badge>
                </Group>
              </Paper>
            );
          })
        )}
      </Stack>
    </section>
  );
}
