import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { SystemReportCreationAction } from "./SystemReportCreationAction";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("keeps UUID workspace and System identity in the report creation link", async () => {
  renderCreationAction({
    systemId: "system/payments",
    workspaceId: "workspace/north",
    workspaceName: undefined,
  });

  await expect
    .element(page.getByRole("link", { name: "Create report" }))
    .toHaveAttribute(
      "href",
      "/workspaces/workspace%2Fnorth/systems/system%2Fpayments/reports/new",
    );
});

test("keeps named workspace and System identity in the report creation link", async () => {
  renderCreationAction({
    systemId: "system/payments",
    workspaceId: undefined,
    workspaceName: "quality team",
  });

  await expect
    .element(page.getByRole("link", { name: "Create report" }))
    .toHaveAttribute(
      "href",
      "/workspace/quality%20team/systems/system%2Fpayments/reports/new",
    );
});

function renderCreationAction(properties: {
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
}) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter>
          <SystemReportCreationAction {...properties} />
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );
}
