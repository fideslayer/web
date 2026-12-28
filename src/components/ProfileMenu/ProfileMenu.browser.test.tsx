import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { store } from "../../app/store";
import { AuthSessionProvider } from "../../auth/session/auth-session-context";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import {
  agentRuntimeAvailable,
  agentRuntimeUnavailable,
} from "../../features/agent/agent-slice";
import { I18nProvider } from "../../i18n";
import { ProfileMenu } from "./ProfileMenu";

let signOutCalls = 0;
const queryClient = new QueryClient();

function InteractiveProfileMenu() {
  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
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

function renderProfileMenu() {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <Provider store={store}>
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <MemoryRouter>
            <InteractiveProfileMenu />
          </MemoryRouter>
        </I18nProvider>
      </MantineProvider>
    </Provider>,
  );
}

test("shows the agent dashboard item only while the agent runtime is available", async () => {
  store.dispatch(agentRuntimeUnavailable());
  renderProfileMenu();
  await page.getByRole("button", { name: "Profile" }).click();
  await expect
    .element(page.getByRole("menuitem", { name: "Sign out" }))
    .toBeVisible();
  expect(
    page.getByRole("menuitem", { name: "Dynamic dashboard" }).elements(),
  ).toHaveLength(0);

  store.dispatch(agentRuntimeAvailable());
  await expect
    .element(page.getByRole("menuitem", { name: "Dynamic dashboard" }))
    .toBeVisible();
});

test("opens the profile menu and invokes sign out through accessible controls", async () => {
  renderProfileMenu();

  const profile = page.getByRole("button", { name: "Profile" });
  await profile.click();

  const signOut = page.getByRole("menuitem", { name: "Sign out" });
  await expect.element(signOut).toBeVisible();

  await signOut.click();

  expect(signOutCalls).toBe(1);
});

test("names each language in the language submenu by its endonym", async () => {
  renderProfileMenu();

  await page.getByRole("button", { name: "Profile" }).click();
  await page.getByRole("menuitem", { name: "Language" }).click();

  const hebrew = page.getByRole("menuitem", { name: "עברית", exact: true });
  await expect.element(hebrew).toHaveAttribute("lang", "he");
  await expect.element(hebrew).toHaveAttribute("dir", "rtl");
  await expect
    .element(page.getByRole("menuitem", { name: "Español", exact: true }))
    .toHaveAttribute("lang", "es");
});
