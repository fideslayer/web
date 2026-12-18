import assert from "node:assert/strict";
import { afterAll, beforeAll, test } from "vitest";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import {
  routes,
  outputPathFor,
} from "../route-manifest/route-screenshot-manifest.mjs";
import {
  savedDiagramFlow,
  waitForFlowDiagram,
  diagramNodeLabels,
} from "./flow-diagram-screenshot.mjs";

let browser;
// Chromium launch exceeds the 10 s hook default under host load.
beforeAll(async () => {
  browser = await chromium.launch();
}, 60_000);
afterAll(async () => {
  await browser?.close();
});

test("saved diagram readiness rejects empty, hidden, zero-size and incomplete diagrams", async () => {
  const page = await browser.newPage();
  try {
    for (const content of [
      "<p>Rendering diagram...</p>",
      '<svg width="0" height="0"></svg>',
      '<svg width="400" height="200"><text>Open checkout</text></svg>',
      `<svg style="display:none" width="400" height="200">${diagramNodeLabels.map((label) => `<text>${label}</text>`).join("")}</svg>`,
    ]) {
      await page.setContent(
        `<div role="img" aria-label="Flowchart diagram">${content}</div>`,
      );
      await assert.rejects(waitForFlowDiagram(page, "saved", 100));
    }
    await page.setContent(
      `<div role="img" aria-label="Flowchart diagram"><svg width="1200" height="200"><g id="test-checkout-0"><text x="0" y="20">Open checkout</text></g><g id="test-payment-1"><text x="200" y="20">Submit payment</text></g>${diagramNodeLabels
        .slice(2)
        .map(
          (label, index) =>
            `<text x="${400 + index * 200}" y="20">${label}</text>`,
        )
        .join("")}</svg></div>`,
    );
    await waitForFlowDiagram(page, "saved", 1000);
    await page.locator('[id="test-payment-1"] text').evaluate((label) => {
      label.setAttribute("x", "0");
      label.setAttribute("y", "60");
    });
    await assert.rejects(waitForFlowDiagram(page, "saved", 100));
  } finally {
    await page.close();
  }
}, 60_000); // Renders several pages and waits on each; 5 s is too short under host load.

test("Flow detail captures saved diagram separately from the existing empty state", () => {
  const empty = routes.find((route) => route.path.endsWith("/flows/flow-demo"));
  const diagram = routes.find((route) =>
    route.path.endsWith("/flows/flow-diagram"),
  );
  assert.ok(empty);
  assert.ok(diagram, "missing saved diagram scenario");
  assert.ok(diagram.path.endsWith(`/flows/${savedDiagramFlow.id}`));
  for (const label of diagramNodeLabels)
    assert.ok(savedDiagramFlow.mermaid_flowchart.includes(label));
  const runner = readFileSync(
    new URL("../route-screenshots.mjs", import.meta.url),
    "utf8",
  );
  const fixtures = readFileSync(
    new URL("../next-navigation/next-navigation-fixtures.mjs", import.meta.url),
    "utf8",
  );
  assert.ok(fixtures.includes("body = savedDiagramFlow"));
  assert.ok(
    runner.includes("await waitForFlowDiagram(page, route.flowDiagram)"),
  );
  assert.ok(
    runner.indexOf("await waitForFlowDiagram(page, route.flowDiagram)") <
      runner.indexOf("await waitForVisualStability(page, outputPath"),
  );
  assert.equal(diagram.flowDiagram, "saved");
  assert.equal(empty.flowDiagram, "empty");
  assert.match(
    outputPathFor(diagram),
    /\/flows\/\[flowId\]\/screenshots\/saved-diagram\.desktop\.png$/,
  );
  assert.notEqual(outputPathFor(empty), outputPathFor(diagram));
});
