import { Paper, Text, Title } from "@mantine/core";
import { MermaidFlowchart } from "../../../components/MermaidFlowchart/MermaidFlowchart";
import { useTranslation } from "../../../i18n";

type FlowDiagramProperties = { source: string | null | undefined };

export function FlowDiagram({ source }: FlowDiagramProperties) {
  const { t } = useTranslation();
  return (
    <Paper p="md" withBorder>
      {source?.trim() ? (
        <MermaidFlowchart source={source} />
      ) : (
        <section aria-labelledby="flow-diagram-empty-title">
          <Title id="flow-diagram-empty-title" order={3}>
            {t("ui.flow.diagramPreview")}
          </Title>
          <Text c="dimmed">{t("ui.flow.diagramEmpty")}</Text>
        </section>
      )}
    </Paper>
  );
}
