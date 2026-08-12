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
