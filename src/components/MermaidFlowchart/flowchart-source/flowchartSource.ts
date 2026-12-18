export type FlowchartValidation =
  { valid: true; source: string } | { valid: false; message: string };

const unsafeSyntax =
  /(?:%%\{|\bclick\b|\bhref\b|\bhttps?:\/\/|<\/?[a-z][^>]*>|&(?:#\d+|#x[\da-f]+|[a-z]+);)/i;

export function validateFlowchartSource(source: string): FlowchartValidation {
  const normalized = source
    .replaceAll("\r\n", "\n")
    .replaceAll("\r", "\n")
    .trim();
  if (!normalized) {
    return { valid: false, message: "Add a flowchart before saving." };
  }
  if (unsafeSyntax.test(normalized)) {
    return {
      valid: false,
      message: "Only safe flowchart syntax is supported.",
    };
  }
  if (!/^(?:flowchart|graph)\b/i.test(normalized)) {
    return {
      valid: false,
      message: "Start the diagram with flowchart or graph.",
    };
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
