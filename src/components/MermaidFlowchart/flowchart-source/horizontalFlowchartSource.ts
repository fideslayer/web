/** Override only the validated diagram's declaration for display; never persist it. */
export function horizontalFlowchartSource(source: string): string {
  return source.replace(
    /^(flowchart|graph)\b(?:\s+(?:TD|TB|BT|RL|LR)\b)?/i,
    "$1 LR",
  );
}
