import { describe, expect, it } from "vitest";
import {
  createFlowchartStarter,
  validateFlowchartSource,
} from "./flowchartSource";

describe("validateFlowchartSource", () => {
  it("accepts a flowchart declaration and normalizes line endings", () => {
    expect(
      validateFlowchartSource("flowchart TD\r\n  Start --> Complete\r\n"),
    ).toEqual({
      valid: true,
      source: "flowchart TD\n  Start --> Complete",
    });
  });

  it("rejects unsafe Mermaid directives before loading the renderer", () => {
    expect(
      validateFlowchartSource(
        'flowchart TD\nclick Start href "https://evil.test"',
      ),
    ).toEqual({
      valid: false,
      message: "Only safe flowchart syntax is supported.",
    });
  });

  it("rejects a diagram that is not a flowchart", () => {
    expect(
      validateFlowchartSource("sequenceDiagram\nAlice->>Bob: hello"),
    ).toEqual({
      valid: false,
      message: "Start the diagram with flowchart or graph.",
    });
  });
});

describe("createFlowchartStarter", () => {
  it("escapes a prompt-derived name so it cannot change Mermaid syntax", () => {
    expect(createFlowchartStarter('Sign up["] --> Inject')).toBe(
      "flowchart TD\n  start[Start] --> flow[Sign up -- Inject] --> complete[Complete]",
    );
  });
});
