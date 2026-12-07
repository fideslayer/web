import { execFileSync } from "node:child_process";
import { repoRoot } from "./paths.mjs";
import { isCssRelocationOnly } from "./css-relocation.mjs";
import { isTypographyTokenMigrationOnly } from "./typography-token-migration.mjs";
import { isStrokeTokenMigrationOnly } from "./stroke-token-migration.mjs";
import { isControlTokenMigrationOnly } from "./control-elevation-token-migration.mjs";
import { isElevationTokenMigrationOnly } from "./elevation-token-migration.mjs";
import { isMotionTokenMigrationOnly } from "./motion-token-migration.mjs";
import {
  isNonVisualNavigationRewire,
  isNonVisualPromptExtraction,
  isNonVisualQueryRewire,
  isStoryProviderOnly,
  isTranslationOnlyRewire,
} from "./rewire-markers.mjs";

export function isSourceRewireOnly(baseRef, path) {
  if (!/\.(css|tsx?|jsx?)$/.test(path)) return false;
  let output;
  try {
    output = execFileSync(
      "git",
      ["diff", "--unified=0", `${baseRef}...HEAD`, "--", path],
      {
        cwd: repoRoot,
        encoding: "utf8",
      },
    );
  } catch {
    return false;
  }
  const changedLines = output
    .split("\n")
    .filter(
      (line) =>
        (line.startsWith("+") || line.startsWith("-")) &&
        !line.startsWith("+++") &&
        !line.startsWith("---"),
    );
  if (
    isCssRelocationOnly(baseRef, path, changedLines) ||
    isTypographyTokenMigrationOnly(changedLines) ||
    isStrokeTokenMigrationOnly(changedLines) ||
    isControlTokenMigrationOnly(changedLines) ||
    isMotionTokenMigrationOnly(changedLines) ||
    isElevationTokenMigrationOnly(changedLines) ||
    isTranslationOnlyRewire(changedLines) ||
    isNonVisualPromptExtraction(changedLines) ||
    isNonVisualQueryRewire(changedLines) ||
    isNonVisualNavigationRewire(changedLines) ||
    isStoryProviderOnly(changedLines)
  )
    return true;
  return (
    changedLines.length > 0 &&
    changedLines.every((line) => {
      const value = line.slice(1).trim();
      return (
        value === "" ||
        value === "return {" ||
        value === "};" ||
        value === "}" ||
        value.startsWith("import ") ||
        value.startsWith("export ") ||
        /Dogfood|dogfood|ReportSurface|ReportSections|report-disclosure|report-result|RunSetupPage|runSetup|runEnvironment|runSetupValidation|deriveRunPreview|changeKind|changeRef|changeSummary|report_questions|evidence_requirements|sampleData|defaultSystemAccessPolicy|accessPolicy|startReleaseCheckRuns|startValidationRuns|buildReleaseCheckContext|buildValidationContext|environment_key|flow_ids|release_check|releaseCheck|releaseChecks|release-check|ReleaseCheck|Validation|validations|validation|result\.runs|const result|const runs|api\.startRun|createReleaseCheck|createValidation|run_ids|onStarted|kind:|reference:|summary:|preview|screenshotMode|AgentProductActionResults/.test(
          value,
        )
      );
    })
  );
}
