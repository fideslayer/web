import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const sidebar = readFileSync(
  new URL(
    "../../src/agent/sidebar/resizable-agent-sidebar.tsx",
    import.meta.url,
  ),
  "utf8",
);

test("uses the mobile agent launcher before rendering recovery sidebar", () => {
  assert.match(
    sidebar,
    /if \(!showAgent && isMobile\) \{\s*return \(\s*<MobileAgentLayout/,
  );
});
