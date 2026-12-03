/* eslint-disable i18next/no-literal-string -- test fixtures pass English copy on purpose */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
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

test("selects another workspace through its labeled selector", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <InteractiveWorkspaceSwitcher />
    </MantineProvider>,
  );

  const workspace = page.getByRole("textbox", { name: "Workspace" });
  await expect.element(workspace).toHaveValue("Ofek's private workspace");

  await userEvent.click(workspace);
  await userEvent.keyboard("{ArrowDown}");

  const releaseTeam = page.getByRole("option", { name: "Release team" });
  await expect.element(releaseTeam).toBeVisible();
  await releaseTeam.click();

  await expect.element(workspace).toHaveValue("Release team");
});
