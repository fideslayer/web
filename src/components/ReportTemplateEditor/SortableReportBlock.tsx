import { useSortable } from "@dnd-kit/sortable"; // screenshot-policy: nonvisual-query-rewire
import { Select } from "@mantine/core";
import { CSS } from "@dnd-kit/utilities";
import {
  blockLabels,
  promptPlaceholder,
  titlePlaceholder,
  type ReportTemplateBlock,
} from "./reportTemplate";
import { isOneOf } from "../../type-guards";
import { useTranslation } from "../../i18n";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

interface Properties {
  block: ReportTemplateBlock;
  onRemove: () => void;
  onUpdate: (patch: Partial<ReportTemplateBlock>) => void;
}

export function SortableReportBlock({ block, onRemove, onUpdate }: Properties) {
  const { t } = useTranslation();
  const blockLabel =
    block.type === "section"
      ? t("wf.setup.reportContract")
      : block.type === "question"
        ? t("ui.report.reportAnswers")
        : t("ui.report.evidenceDetails");
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      className={`report-block-card ${isDragging ? "dragging" : ""}`}
      style={style}
    >
      <div className="report-block-header">
        <button
          className="drag-handle"
          type="button"
          aria-label={`${t("wf.setup.change")}: ${block.title}`}
          {...attributes}
          {...listeners}
        >
          {String.fromCharCode(0x283f)}
        </button>
        <span className={`report-block-type ${block.type}`}>{blockLabel}</span>
        <button className="link-button" type="button" onClick={onRemove}>
          {t("wf.settings.cancel")}
        </button>
      </div>
      <input
        aria-label={`${blockLabel} ${t("wf.setup.summary")}`}
        placeholder={titlePlaceholder[block.type]}
        value={block.title}
        onChange={(event) => onUpdate({ title: event.target.value })}
      />
      <MarkdownEditor
        ariaLabel={`${blockLabel} ${t("wf.setup.mission")}`}
        placeholder={promptPlaceholder[block.type]}
        minRows={block.type === "section" ? 2 : 3}
        value={block.prompt}
        onChange={(prompt) => onUpdate({ prompt })}
      />
      <div className="report-block-options">
        {block.type === "question" && (
          <QuestionAnswerSelect block={block} onUpdate={onUpdate} />
        )}
        <label className="check-row">
          <input
            checked={block.required}
            type="checkbox"
            onChange={(event) => onUpdate({ required: event.target.checked })}
          />
          {t("ui.report.requiredEvidence")}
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
  const { t } = useTranslation();
  return (
    <label>
      {t("wf.setup.changeType")}
      <Select
        aria-label={t("wf.setup.changeType")}
        data={[
          { value: "narrative", label: t("wf.setup.summary") },
          { value: "boolean", label: t("wf.setup.review") },
          { value: "rating", label: t("ui.report.confidence") },
        ]}
        value={block.answerType}
        onChange={(value) => {
          if (value && isOneOf(value, ["narrative", "boolean", "rating"])) {
            onUpdate({ answerType: value });
          }
        }}
      />
    </label>
  );
}
