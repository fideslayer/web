import type { TranslationKey } from "../../i18n";

export { reportBlocksFromTemplate } from "./reportTemplateParser"; // screenshot-policy: nonvisual-query-rewire

export type ReportBlockType = "section" | "question" | "evidence";
export type ReportAnswerType = "narrative" | "boolean" | "rating";

export interface ReportTemplateBlock {
  id: string;
  type: ReportBlockType;
  title: string;
  prompt: string;
  answerType: ReportAnswerType;
  required: boolean;
}

// Seeded text is translated once, when the block is created. It is then user data.
export function createReportBlock(
  type: ReportBlockType,
  translate: (key: TranslationKey) => string,
): ReportTemplateBlock {
  return {
    id: `${type}_${randomId()}`,
    type,
    title: translate(defaultTitle[type]),
    prompt: translate(defaultPrompt[type]),
    answerType: type === "question" ? "narrative" : "boolean",
    required: type !== "section",
  };
}

export function reportBlocksToTemplate(
  blocks: ReportTemplateBlock[],
  translate: (key: TranslationKey) => string,
): Record<string, unknown> | null {
  const normalized = normalizeReportBlocks(blocks, translate);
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

/**
 * A cleared title keeps the default title for the block type, so prompt text
 * is never saved as the section title.
 */
export function normalizeReportBlocks(
  blocks: ReportTemplateBlock[],
  translate: (key: TranslationKey) => string,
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
      title: block.title || translate(defaultTitle[block.type]),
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

function randomId() {
  if ("crypto" in globalThis && "randomUUID" in globalThis.crypto) {
    return globalThis.crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

const defaultTitle: Record<ReportBlockType, TranslationKey> = {
  section: "ui.reportTemplate.defaultSection",
  question: "ui.reportTemplate.defaultQuestionTitle",
  evidence: "ui.reportTemplate.defaultEvidenceTitle",
};

const defaultPrompt: Record<ReportBlockType, TranslationKey> = {
  section: "ui.reportTemplate.defaultSectionInstruction",
  question: "ui.reportTemplate.defaultQuestion",
  evidence: "ui.reportTemplate.defaultEvidence",
};

export const titlePlaceholder: Record<ReportBlockType, TranslationKey> = {
  section: "ui.reportTemplate.placeholderSection",
  question: "ui.reportTemplate.placeholderQuestion",
  evidence: "ui.reportTemplate.placeholderEvidence",
};

export const promptPlaceholder: Record<ReportBlockType, TranslationKey> = {
  section: "ui.reportTemplate.placeholderSectionHint",
  question: "ui.reportTemplate.placeholderQuestionHint",
  evidence: "ui.reportTemplate.placeholderEvidenceHint",
};
