import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  blockLabels,
  promptPlaceholder,
  titlePlaceholder,
  type ReportAnswerType,
  type ReportTemplateBlock,
} from "./reportTemplate";

interface Properties {
  block: ReportTemplateBlock;
  onRemove: () => void;
  onUpdate: (patch: Partial<ReportTemplateBlock>) => void;
}

export function SortableReportBlock({ block, onRemove, onUpdate }: Properties) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <li ref={setNodeRef} className={`report-block-card ${isDragging ? "dragging" : ""}`} style={style}>
      <div className="report-block-header">
        <button className="drag-handle" type="button" aria-label={`Drag ${block.title}`} {...attributes} {...listeners}>
          ⠿
        </button>
        <span className={`report-block-type ${block.type}`}>{blockLabels[block.type]}</span>
        <button className="link-button" type="button" onClick={onRemove}>
          Remove
        </button>
      </div>
      <input
        aria-label={`${blockLabels[block.type]} title`}
        placeholder={titlePlaceholder[block.type]}
        value={block.title}
        onChange={(event) => onUpdate({ title: event.target.value })}
      />
      <textarea
        aria-label={`${blockLabels[block.type]} prompt`}
        placeholder={promptPlaceholder[block.type]}
        rows={block.type === "section" ? 2 : 3}
        value={block.prompt}
        onChange={(event) => onUpdate({ prompt: event.target.value })}
      />
      <div className="report-block-options">
        {block.type === "question" && <QuestionAnswerSelect block={block} onUpdate={onUpdate} />}
        <label className="check-row">
          <input
            checked={block.required}
            type="checkbox"
            onChange={(event) => onUpdate({ required: event.target.checked })}
          />
          Required in Report
        </label>
      </div>
    </li>
  );
}

function QuestionAnswerSelect({
  block,
  onUpdate,
}: {
  block: ReportTemplateBlock;
  onUpdate: (patch: Partial<ReportTemplateBlock>) => void;
}) {
  return (
    <label>
      Answer type
      <select value={block.answerType} onChange={(event) => onUpdate({ answerType: event.target.value as ReportAnswerType })}>
        <option value="narrative">Narrative</option>
        <option value="boolean">Yes / No</option>
        <option value="rating">Rating</option>
      </select>
    </label>
  );
}
