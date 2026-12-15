import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

const workspaces = [
  { id: "private-ofek", name: "Ofek's private workspace" },
  { id: "shared-release", name: "Release team" },
];

function InteractiveWorkspaceSwitcher() {
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(
    workspaces[0].id,
  );

  return (
    <WorkspaceSwitcher
      isLoading={false}
      label="Workspace"
      selectedWorkspaceId={selectedWorkspaceId}
      workspaces={workspaces}
      onSelect={setSelectedWorkspaceId}
    />
  );
}

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("selects another workspace through its labeled menu", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <InteractiveWorkspaceSwitcher />
      </I18nProvider>
    </MantineProvider>,
  );

  const trigger = page.getByRole("button", { name: "Workspace" });
  await expect.element(trigger).toHaveTextContent("Ofek's private workspace");

  await trigger.click();

  const releaseTeam = page.getByRole("menuitem", { name: "Release team" });
  await expect.element(releaseTeam).toBeVisible();
  await releaseTeam.click();

  await expect.element(trigger).toHaveTextContent("Release team");
});
