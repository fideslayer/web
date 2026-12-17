import type { ChangeKind } from "./coverage-types";

// Registry draft contract: POST /systems/{id}/miss-reviews. Shapes are snake_case JSON.
export const CHANGE_KINDS: ChangeKind[] = [
  "code",
  "dependencies",
  "look_ui",
  "email",
  "build_deploy",
  "config",
  "docs",
];

export type MissInput = {
  area_kind: ChangeKind;
  description: string;
  repository?: string;
  pr_number?: number;
  head_sha?: string;
};

/** Reads the optional PR field: empty is fine, anything else must be a whole number above zero. */
export function parsePrNumber(value: string): number | null | "invalid" {
  const text = value.trim().replace(/^#/, "");
  if (text === "") return null;
  return /^[1-9]\d*$/.test(text) ? Number(text) : "invalid";
}
