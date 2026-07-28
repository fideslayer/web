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
import { createReportBlock, type ReportBlockType, type ReportTemplateBlock } from "./reportTemplate";
import { SortableReportBlock } from "./SortableReportBlock";

interface Props {
  blocks: ReportTemplateBlock[];
  onChange: (blocks: ReportTemplateBlock[]) => void;
}

export function ReportTemplateEditor({ blocks, onChange }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const addBlock = (type: ReportBlockType) => {
    onChange([...blocks, createReportBlock(type)]);
  };

  const updateBlock = (id: string, patch: Partial<ReportTemplateBlock>) => {
    onChange(blocks.map((block) => (block.id === id ? { ...block, ...patch } : block)));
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
      <div className="report-block-palette" aria-label="Report block components">
        <button className="secondary" type="button" onClick={() => addBlock("section")}>
          + Section
        </button>
        <button className="secondary" type="button" onClick={() => addBlock("question")}>
          + Question
        </button>
        <button className="secondary" type="button" onClick={() => addBlock("evidence")}>
          + Evidence
        </button>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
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
        <p className="empty">Add sections, reviewer questions, and evidence requirements to build the Report template.</p>
      )}
    </div>
  );
}
