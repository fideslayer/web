import { readFileSync } from "node:fs";

// Single reader for the user-facing agent flag declared in src/agent/agentRuntime.ts.
// Scripts and next.config.mjs share this so a change to the declaration is checked in one place.
const agentRuntimeSource = new URL(
  "../../src/agent/agentRuntime.ts",
  import.meta.url,
);
const enabledDeclaration = /userFacingAgentEnabled\s*=\s*true/;
const anyDeclaration =
  /export const userFacingAgentEnabled\s*(?::\s*boolean\s*)?=\s*(true|false)\b/;

export function isUserFacingAgentEnabled(source) {
  return enabledDeclaration.test(source);
}

// A rename or reformat of the declaration throws here, so the agent checks cannot switch off silently.
export class AgentFlagDeclarationError extends Error {
  code = "AGENT_FLAG_DECLARATION_NOT_FOUND";
}

export function readUserFacingAgentEnabled(sourceUrl = agentRuntimeSource) {
  const source = readFileSync(sourceUrl, "utf8");
  const match = anyDeclaration.exec(source);
  if (!match)
    throw new AgentFlagDeclarationError(
      "userFacingAgentEnabled declaration not found in src/agent/agentRuntime.ts",
    );
  return match[1] === "true";
}

export const userFacingAgentEnabled = readUserFacingAgentEnabled();
