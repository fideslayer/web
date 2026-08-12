import { defaultPrompt, defaultTitle } from "./reportTemplateDefaults";
import type {
  ReportBlockType,
  ReportTemplateBlock,
} from "./reportTemplateTypes";

export function createReportBlock(type: ReportBlockType): ReportTemplateBlock {
  return {
    id: `${type}_${randomId()}`,
    type,
    title: defaultTitle[type],
    prompt: defaultPrompt[type],
    answerType: type === "question" ? "narrative" : "boolean",
    required: type !== "section",
  };
}

export function reportBlocksToTemplate(
  blocks: ReportTemplateBlock[],
): Record<string, unknown> | null {
  const normalized = normalizeReportBlocks(blocks);
  if (normalized.length === 0) return null;
  return {
    mode: "block_report_template",
    blocks: normalized.map(reportBlockToJson),
    questions: normalized.filter(isQuestionBlock).map((block) => ({
      id: block.id,
      question: block.prompt || block.title,
      answer_type: block.answerType,
    })),
    evidence_requirements: normalized
      .filter(isEvidenceBlock)
      .map((block) => block.prompt || block.title),
  };
}

export function reportBlocksFromTemplate(
  template: Record<string, unknown>,
): ReportTemplateBlock[] {
  const blocks = template.blocks;
  if (!Array.isArray(blocks)) return [];
  return blocks.flatMap((block, index) => {
    if (!block || typeof block !== "object") return [];
    const value = block as Record<string, unknown>;
    if (!isReportBlockType(value.type)) return [];
    return [
      {
        id:
          typeof value.id === "string"
            ? value.id
            : `${value.type}_${index + 1}`,
        type: value.type,
        title: typeof value.title === "string" ? value.title : "",
        prompt: typeof value.prompt === "string" ? value.prompt : "",
        answerType:
          value.answer_type === "boolean" || value.answer_type === "rating"
            ? value.answer_type
            : "narrative",
        required:
          typeof value.required === "boolean"
            ? value.required
            : value.type !== "section",
      },
    ];
  });
}

export function normalizeReportBlocks(
  blocks: ReportTemplateBlock[],
): ReportTemplateBlock[] {
  return blocks
    .map((block) => ({
      ...block,
      title: block.title.trim(),
      prompt: block.prompt.trim(),
    }))
    .filter((block) => block.title || block.prompt)
    .map((block) => ({
      ...block,
      title: block.title || fallbackTitle(block),
    }));
}

export function reportBlockToJson(block: ReportTemplateBlock) {
  return {
    id: block.id,
    type: block.type,
    title: block.title,
    prompt: block.prompt,
    answer_type: block.answerType,
    required: block.required,
  };
}

function isQuestionBlock(block: ReportTemplateBlock) {
  return block.type === "question";
}

function isEvidenceBlock(block: ReportTemplateBlock) {
  return block.type === "evidence";
}

function isReportBlockType(value: unknown): value is ReportBlockType {
  return value === "section" || value === "question" || value === "evidence";
}

function fallbackTitle(block: ReportTemplateBlock) {
  return block.type === "question" ? block.prompt : defaultTitle[block.type];
}

function randomId() {
  if ("crypto" in globalThis && "randomUUID" in globalThis.crypto) {
    return globalThis.crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}
