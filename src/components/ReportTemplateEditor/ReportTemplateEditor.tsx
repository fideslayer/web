import { Button, Group, Text } from "@mantine/core";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  createReportBlock,
  type ReportBlockType,
  type ReportTemplateBlock,
} from "./reportTemplate";
import { SortableReportBlock } from "./SortableReportBlock";
import { useTranslation } from "../../i18n";

interface Props {
  blocks: ReportTemplateBlock[];
  onChange: (blocks: ReportTemplateBlock[]) => void;
}

export function ReportTemplateEditor({ blocks, onChange }: Props) {
  const { t } = useTranslation();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const addBlock = (type: ReportBlockType) => {
    onChange([...blocks, createReportBlock(type, t)]);
  };

  const updateBlock = (id: string, patch: Partial<ReportTemplateBlock>) => {
    onChange(
      blocks.map((block) => (block.id === id ? { ...block, ...patch } : block)),
    );
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((block) => block.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((block) => block.id === active.id);
    const newIndex = blocks.findIndex((block) => block.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onChange(arrayMove(blocks, oldIndex, newIndex));
  };

  return (
    <div className="report-template-editor">
      <Group className="report-block-palette" aria-label={t("wf.setup.report")}>
        <Button
          variant="default"
          type="button"
          onClick={() => addBlock("section")}
        >
          + {t("wf.setup.reportContract")}
        </Button>
        <Button
          variant="default"
          type="button"
          onClick={() => addBlock("question")}
        >
          + {t("ui.report.reportAnswers")}
        </Button>
        <Button
          variant="default"
          type="button"
          onClick={() => addBlock("evidence")}
        >
          + {t("ui.report.evidenceDetails")}
        </Button>
      </Group>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={blocks.map((block) => block.id)}
          strategy={verticalListSortingStrategy}
        >
          <ol className="report-block-list">
            {blocks.map((block) => (
              <SortableReportBlock
                key={block.id}
                block={block}
                onRemove={() => removeBlock(block.id)}
                onUpdate={(patch) => updateBlock(block.id, patch)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      {blocks.length === 0 && (
        <p className="empty">{t("wf.setup.reportContract")}</p>
      )}
    </div>
  );
}
