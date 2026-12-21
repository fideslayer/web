import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const productCardsUrl = new URL(
  "../../src/components/UserFacingAgent/product-action-results/AgentProductActionResults.tsx",
  import.meta.url,
);
const productModelUrl = new URL(
  "../../src/components/UserFacingAgent/product-action-results/agent-product-action-result-model.ts",
  import.meta.url,
);
const sidebarUrl = new URL(
  "../../src/components/UserFacingAgent/UserFacingAgentConversation.tsx",
  import.meta.url,
);
const assistantPageUrl = new URL(
  "../../src/components/UserFacingAgent/AgentAssistantPage.tsx",
  import.meta.url,
);

test("agent product action results use internal System, Run, and Evidence links", async () => {
  const [productCards, productModel, sidebar, assistantPage] =
    await Promise.all([
      // eslint-disable-next-line security/detect-non-literal-fs-filename
      readFile(productCardsUrl, "utf8"),
      // eslint-disable-next-line security/detect-non-literal-fs-filename
      readFile(productModelUrl, "utf8"),
      // eslint-disable-next-line security/detect-non-literal-fs-filename
      readFile(sidebarUrl, "utf8"),
      // eslint-disable-next-line security/detect-non-literal-fs-filename
      readFile(assistantPageUrl, "utf8"),
    ]);

  assert.match(productCards, /name: PRODUCT_CARD_ACTION/);
  assert.match(
    productCards,
    /const PRODUCT_CARD_ACTION = "surface_product_cards"/,
  );
  assert.match(productModel, /APP_PATHS\.system\(id\)/);
  assert.match(productModel, /APP_PATHS\.systemRun\(systemId, id\)/);
  assert.match(productModel, /if \(runId\)/);
  assert.match(productCards, /<Link[\s\S]*className="agent-product-card"/);
  assert.match(sidebar, /<AgentProductActionResults \/>/);
  // The /assistant page reuses the same conversation shell as the sidebar
  // (no duplicate markup), so it picks up AgentProductActionResults transitively.
  assert.match(assistantPage, /<UserFacingAgentConversation/);
});
