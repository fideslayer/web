import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { SystemReportCreationAction } from "../SystemReportCreationAction";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("opens Report creation inside the named System route", async () => {
  renderCreationAction({
    returnPath:
      "/workspace/quality-team/systems/payments/reports?query=release",
    systemId: "payments",
    workspaceId: null,
    workspaceName: "quality-team",
  });

  await expect
    .element(page.getByRole("link", { name: "Create Report" }))
    .toHaveAttribute(
      "href",
      "/workspace/quality-team/systems/payments/reports/new?returnTo=%2Fworkspace%2Fquality-team%2Fsystems%2Fpayments%2Freports%3Fquery%3Drelease",
    );
});

test("preserves UUID workspace routes when creating a System Report", async () => {
  renderCreationAction({
    returnPath: "/workspaces/workspace-1/systems/payments/reports",
    systemId: "payments",
    workspaceId: "workspace-1",
    workspaceName: undefined,
  });

  await expect
    .element(page.getByRole("link", { name: "Create Report" }))
    .toHaveAttribute(
      "href",
      "/workspaces/workspace-1/systems/payments/reports/new?returnTo=%2Fworkspaces%2Fworkspace-1%2Fsystems%2Fpayments%2Freports",
    );
});

function renderCreationAction(
  properties: Parameters<typeof SystemReportCreationAction>[0],
) {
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
