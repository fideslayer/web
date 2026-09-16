import { describe, expect, it } from "vitest";
import { horizontalFlowchartSource } from "./horizontalFlowchartSource";

describe("horizontalFlowchartSource", () => {
  it.each(["TD", "TB", "BT", "RL", "LR"])(
    "overrides %s only in the top-level declaration",
    (direction) => {
      const body = '\n  TD["TD to RL"] --> LR[Done]\n  %% Keep TD labels';
      const source = `flowchart ${direction}${body}`;
      expect(horizontalFlowchartSource(source)).toBe(`flowchart LR${body}`);
      expect(source).toBe(`flowchart ${direction}${body}`);
    },
  );

  it.each([
    ["graph BT; A --> B", "graph LR; A --> B"],
    ["flowchart\tTB\n A --> B", "flowchart LR\n A --> B"],
    ["flowchart\nTD\n A --> B", "flowchart LR\n A --> B"],
    ["graph\n A --> B", "graph LR\n A --> B"],
    ["flowchart; A --> B", "flowchart LR; A --> B"],
  ])("supports declaration formatting: %s", (source, expected) => {
    expect(horizontalFlowchartSource(source)).toBe(expected);
  });

  it("leaves nested directions and unrelated syntax unchanged", () => {
    const body = '\nsubgraph group["TD"]\n direction TB\n A --> B\nend';
    expect(horizontalFlowchartSource(`flowchart TD${body}`)).toBe(
      `flowchart LR${body}`,
    );
    expect(horizontalFlowchartSource("sequenceDiagram")).toBe(
      "sequenceDiagram",
    );
  });
});
