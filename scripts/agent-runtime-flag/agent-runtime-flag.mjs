import { readFileSync } from "node:fs";

// Single reader for the user-facing agent flag declared in src/agent/agentRuntime.ts.
// Scripts and next.config.mjs share this so a change to the declaration is checked in one place.
const agentRuntimeSource = new URL(
  "../../src/agent/agentRuntime.ts",
  import.meta.url,
);
const enabledDeclaration = /userFacingAgentEnabled\s*=\s*true/;

export function isUserFacingAgentEnabled(source) {
  return enabledDeclaration.test(source);
}

export const userFacingAgentEnabled = isUserFacingAgentEnabled(
  readFileSync(agentRuntimeSource, "utf8"),
);
