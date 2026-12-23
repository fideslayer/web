import { isRecord } from "../../guards/type-guards"; // screenshot-policy: nonvisual-query-rewire
import type {
  ReportAnswerType,
  ReportBlockType,
  ReportTemplateBlock,
} from "./reportTemplate";

export function reportBlocksFromTemplate(
  template: Record<string, unknown>,
): ReportTemplateBlock[] {
  const blocks = template.blocks;
  if (!Array.isArray(blocks)) return [];
  return blocks.flatMap((block, index) => {
    if (!isRecord(block)) return [];
    if (!isReportBlockType(block.type)) return [];
    return [
      {
        id:
          typeof block.id === "string"
            ? block.id
            : `${block.type}_${index + 1}`,
        type: block.type,
        title: typeof block.title === "string" ? block.title : "",
        prompt: typeof block.prompt === "string" ? block.prompt : "",
        answerType: reportAnswerType(block.answer_type),
        required:
          typeof block.required === "boolean"
            ? block.required
            : block.type !== "section",
      },
    ];
  });
}

function isReportBlockType(value: unknown): value is ReportBlockType {
  return value === "section" || value === "question" || value === "evidence";
}

function reportAnswerType(value: unknown): ReportAnswerType {
  return value === "boolean" || value === "rating" ? value : "narrative";
}
