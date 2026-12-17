import { expect, test } from "vitest";
import type { ArtifactReference } from "../../../../../../../../apiTypes";
import { evidenceRows } from "./evidence-rows";

const t = (key: string, variables?: Record<string, string | number>) =>
  [key, ...Object.values(variables ?? {})].join(" ");
const manifest = [
  { artifact_id: "shot_1", label: "Screenshot at 0:33" },
] as ArtifactReference[];

test("the step leads each value and no invented value appears", () => {
  const rows = evidenceRows(
    [
      { kind: "step", step_key: "03" },
      { kind: "artifact", artifact_id: "shot_1" },
      { kind: "video", artifact_id: "v", start_ms: 30000, end_ms: 38000 },
      { kind: "log", artifact_id: "l", start_line: 1, end_line: 3 },
    ],
    "shot_1",
    manifest,
    t,
  );
  expect(rows).toEqual([
    {
      label: "ui.runReport.evidenceScreenshot",
      value: "ui.runReport.evidenceStep 03 · Screenshot at 0:33",
    },
    {
      label: "ui.runReport.evidenceVideo",
      value: "ui.runReport.evidenceStep 03 · 0:30–0:38",
    },
    {
      label: "ui.runReport.evidenceLog",
      value: "ui.runReport.evidenceStep 03 · ui.runReport.evidenceLines 1 3",
    },
  ]);
});

test("a lone step becomes its own row", () => {
  expect(
    evidenceRows([{ kind: "step", step_key: "03" }], undefined, manifest, t),
  ).toEqual([{ label: "ui.runReport.evidenceStepLabel", value: "03" }]);
});

test("an artifact that is not the screenshot is labelled Artifact", () => {
  const [row] = evidenceRows(
    [{ kind: "artifact", artifact_id: "shot_1" }],
    undefined,
    manifest,
    t,
  );
  expect(row?.label).toBe("ui.runReport.evidenceArtifact");
});
