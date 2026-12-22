import type { CSSProperties } from "react";
import "../flow-instructions-fonts.css";

/** Wait for the exact bundled reference fonts before measuring or accepting input. */
export async function prepareFlowInstructionsLayout(): Promise<void> {
  const loaded = await Promise.all([
    document.fonts.load('400 16px "Flow Sans"'),
    document.fonts.load('400 16px "Flow Hebrew"', "שלום"),
    document.fonts.load('400 16px "Flow Devanagari"', "नमस्ते"),
    document.fonts.load('400 16px "Flow Emoji"', "👨‍👩‍👧‍👦"),
  ]);
  if (loaded.some((faces) => faces.length === 0)) {
    throw new Error(
      "Flow preview fonts are unavailable; retry without discarding your draft.",
    );
  }
}

export const FLOW_INSTRUCTIONS_MAX_ROWS = 20;

/**
 * Canonical small-screen source preview, not a character-width approximation.
 * A 252px content box leaves room for nested panels at a 360px viewport.
 * Markdown syntax and references remain literal so blank lines are preserved.
 */
export const FLOW_INSTRUCTIONS_LAYOUT: CSSProperties = {
  width: "252px",
  fontFamily:
    '"Flow Sans", "Flow Hebrew", "Flow Devanagari", "Flow Emoji", sans-serif',
  fontSize: "16px",
  fontWeight: 400,
  fontStyle: "normal",
  lineHeight: "24px",
  letterSpacing: "normal",
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
  wordBreak: "normal",
  tabSize: 4,
  padding: 0,
  margin: 0,
  border: 0,
  boxSizing: "content-box",
  textTransform: "none",
  textIndent: 0,
  unicodeBidi: "plaintext",
};

/** Keep an empty final line measurable without changing the saved source. */
export function flowInstructionsPreviewText(instructions: string): string {
  return `${instructions.replaceAll("\r\n", "\n").replaceAll("\r", "\n")}\u200B`;
}

/** Browser layout is authoritative; no Unicode width tables or character cap. */
export function measureFlowInstructions(instructions: string): number {
  const preview = document.createElement("div");
  Object.assign(preview.style, FLOW_INSTRUCTIONS_LAYOUT, {
    position: "fixed",
    visibility: "hidden",
    inset: "0 auto auto 0",
  });
  preview.dir = "auto";
  preview.textContent = flowInstructionsPreviewText(instructions);
  document.body.append(preview);
  try {
    return Math.round(preview.getBoundingClientRect().height / 24);
  } finally {
    preview.remove();
  }
}
