import { MantineProvider } from "@mantine/core";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { EnvironmentManagementEditor } from "./EnvironmentManagementEditor";

function EditableCatalog() {
  const [environments, setEnvironments] = useState([
    { id: "staging", name: "Staging", prompt: "Use the test account." },
  ]);
  return (
    <EnvironmentManagementEditor
      environments={environments}
      error={null}
      loading={false}
      selectedId="staging"
      systems={[]}
      onCreateEnvironment={() => undefined}
      onRemove={() => undefined}
      onSelect={() => undefined}
      onSystemRename={() => undefined}
      onUpdate={(id, patch) => {
        setEnvironments((current) =>
          current.map((environment) =>
            environment.id === id ? { ...environment, ...patch } : environment,
          ),
        );
      }}
    />
  );
}

test("retains the focused editor while renaming a search result and preserves the draft", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  try {
    root.render(
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <EditableCatalog />
        </I18nProvider>
      </MantineProvider>,
    );
    const search = page.getByRole("textbox", {
      name: "Search environments",
      exact: true,
    });
    await search.fill(" staging ");
    const name = page.getByRole("textbox", {
      name: "Environment name",
      exact: true,
    });
    await name.fill("Preview");
    await expect.element(name).toHaveValue("Preview");
    await expect
      .element(
        page.getByRole("button", { name: "Remove environment", exact: true }),
      )
      .toBeDisabled();
    await search.click();
    await expect
      .element(
        page.getByText("No environments match this search.", { exact: true }),
      )
      .toBeVisible();
    await search.fill("");
    await expect.element(name).toHaveValue("Preview");
  } finally {
    root.unmount();
    container.remove();
  }
});
