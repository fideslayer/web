import type { TranslationKey } from "../../i18n";

export type FlowchartValidation =
  | { valid: true; source: string }
  | { valid: false; messageKey: TranslationKey };

const unsafeSyntax =
  /(?:%%\{|\bclick\b|\bhref\b|\bhttps?:\/\/|<\/?[a-z][^>]*>|&(?:#\d+|#x[\da-f]+|[a-z]+);)/i;

export function validateFlowchartSource(source: string): FlowchartValidation {
  const normalized = source
    .replaceAll("\r\n", "\n")
    .replaceAll("\r", "\n")
    .trim();
  if (!normalized) {
    return { valid: false, messageKey: "ui.mermaid.errorEmpty" };
  }
  if (unsafeSyntax.test(normalized)) {
    return { valid: false, messageKey: "ui.mermaid.errorUnsafe" };
  }
  if (!/^(?:flowchart|graph)\b/i.test(normalized)) {
    return { valid: false, messageKey: "ui.mermaid.errorStart" };
  }
  return { valid: true, source: normalized };
}

export function createFlowchartStarter(name: string): string {
  const label = escapeMermaidLabel(name.trim() || "Flow");
  return `flowchart TD\n  start[Start] --> flow[${label}] --> complete[Complete]`;
}

function escapeMermaidLabel(value: string): string {
  return value
    .replaceAll(/[^\p{L}\p{N} .,'!?_-]+/gu, " ")
    .replaceAll(/\s+/g, " ")
    .trim();
}
