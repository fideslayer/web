import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "vitest";

test("token access is a self-service user settings route backed by the Registry profile contract", () => {
  const api = readFileSync("src/api-modules/systems.ts", "utf8");
  const paths = readFileSync("src/app/paths.ts", "utf8");
  const userSettings = readFileSync(
    "src/components/SettingsPage/user-settings/UserSettingsPage.tsx",
    "utf8",
  );
  const page = readFileSync(
    "src/app/user-settings/token-access/page.tsx",
    "utf8",
  );
  const controls = readFileSync(
    "src/app/user-settings/token-access/capability-profile-card.tsx",
    "utf8",
  );
  const confirmation = readFileSync(
    "src/app/user-settings/token-access/capability-profile-confirmation.tsx",
    "utf8",
  );
  const query = readFileSync(
    "src/app/queries/access/token-attribute-profile.ts",
    "utf8",
  );

  assert.match(api, /getTokenAttributeProfile[\s\S]*token-attribute-profile/);
  assert.match(api, /updateTokenAttributeProfile[\s\S]*method: "PUT"/);
  assert.match(
    api,
    /JSON\.stringify\(\{ requested_capabilities \}\)/,
    "the API client must only submit requested capabilities",
  );
  assert.match(paths, /tokenAccess: "\/user-settings\/token-access"/);
  assert.doesNotThrow(
    () => statSync("app/user-settings/token-access/page.next.tsx"),
    "the Next App Router should expose the token access route",
  );
  assert.match(userSettings, /APP_PATHS\.tokenAccess/);
  assert.match(query, /useQuery[\s\S]*getTokenAttributeProfile/);
  assert.match(query, /useMutation[\s\S]*updateTokenAttributeProfile/);
  assert.match(controls, /CapabilityProfileConfirmation/);
  assert.match(confirmation, /role="alertdialog"/);
  assert.match(controls, /role="alert"/);
  assert.match(controls, /can_request_write/);
  assert.match(page, /effective_capabilities/);
});
