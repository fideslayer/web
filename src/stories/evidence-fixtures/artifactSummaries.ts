import type { EvidenceArtifactSummary } from "../../apiTypes";

export const readyArtifactSummary: EvidenceArtifactSummary[] = [
  {
    kind: "trace",
    label: "Runtime trace",
    status: "ready",
    requirement: "optional",
    url: "/artifacts/run-done/full-trace.jsonl",
    reason: null,
  },
  {
    kind: "log",
    label: "Agent log",
    status: "ready",
    requirement: "conditional",
    url: "/artifacts/run-done/agent.log",
    reason: null,
  },
  {
    kind: "playwright-trace",
    label: "Playwright trace",
    status: "ready",
    requirement: "required",
    url: "/artifacts/run-done/playwright/trace.zip",
    reason: null,
  },
  {
    kind: "screenshot",
    label: "Screenshots",
    status: "ready",
    requirement: "conditional",
    url: "https://placehold.co/520x320/ffffff/111111?text=Dashboard",
    reason: null,
  },
];

export function partialArtifactSummary(
  reason: string,
): EvidenceArtifactSummary[] {
  return [
    readyArtifactSummary[0],
    readyArtifactSummary[1],
    {
      kind: "playwright-trace",
      label: "Playwright trace",
      status: "missing",
      requirement: "required",
      url: null,
      reason,
    },
    {
      kind: "screenshot",
      label: "Screenshots",
      status: "missing",
      requirement: "conditional",
      url: null,
      reason: "No standalone screenshots were captured for this run.",
    },
  ];
}

export const apiOnlyArtifactSummary: EvidenceArtifactSummary[] = [
  {
    kind: "trace",
    label: "Runtime trace",
    status: "ready",
    requirement: "optional",
    url: "/artifacts/run-api/full-trace.jsonl",
    reason: null,
  },
  {
    kind: "log",
    label: "Agent log",
    status: "ready",
    requirement: "conditional",
    url: "/artifacts/run-api/agent.log",
    reason: null,
  },
  {
    kind: "playwright-trace",
    label: "Playwright trace",
    status: "not_applicable",
    requirement: "required",
    url: null,
    reason: "This flow has no browser steps.",
  },
  {
    kind: "screenshot",
    label: "Screenshots",
    status: "not_applicable",
    requirement: "conditional",
    url: null,
    reason: "This flow has no browser steps.",
  },
];
