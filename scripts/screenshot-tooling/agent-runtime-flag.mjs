import { readFileSync } from "node:fs";

const agentRuntimeSource = new URL(
  "../../src/agent/agentRuntime.ts",
  import.meta.url,
);
const flagDeclaration =
  /export const userFacingAgentEnabled\s*(?::\s*boolean\s*)?=\s*(true|false)\b/;

// Reads the owner flag from src/agent/agentRuntime.ts. A rename or reformat of the
// declaration throws here, so the agent checks cannot switch off silently.
export function readUserFacingAgentEnabled(sourceUrl = agentRuntimeSource) {
  const match = flagDeclaration.exec(readFileSync(sourceUrl, "utf8"));
  if (!match)
    throw new Error(
      "userFacingAgentEnabled declaration not found in src/agent/agentRuntime.ts",
    );
  return match[1] === "true";
}
