import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { AuthSessionProvider } from "../../auth/auth-session-context";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { I18nProvider } from "../../i18n";
import { ProfileMenu } from "./ProfileMenu";

let signOutCalls = 0;

function InteractiveProfileMenu() {
  return (
    <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
      <AuthSessionProvider
        email="ofek@example.com"
        onDeleteAccount={async () => {
          await Promise.resolve();
        }}
        onSignOut={() => {
          signOutCalls += 1;
        }}
      >
        <ProfileMenu />
      </AuthSessionProvider>
    </WorkspaceContextProvider>
  );
}

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  signOutCalls = 0;
});

test("opens the profile menu and invokes sign out through accessible controls", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter>
          <InteractiveProfileMenu />
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );

  const profile = page.getByRole("button", { name: "Profile" });
  await profile.click();

  const signOut = page.getByRole("menuitem", { name: "Sign out" });
  await expect.element(signOut).toBeVisible();

  await signOut.click();

  expect(signOutCalls).toBe(1);
});
