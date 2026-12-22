import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { FlowCatalogReturnLink } from "../FlowCatalogReturnLink";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("returns to the exact filtered Flow catalog", async () => {
  renderFlowCatalogReturnLink();

  await expect
    .element(page.getByRole("link", { name: "Back to Flows" }))
    .toHaveAttribute(
      "href",
      "/development/systems/payments/flows?query=checkout",
    );
});

function renderFlowCatalogReturnLink() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter>
          <FlowCatalogReturnLink href="/development/systems/payments/flows?query=checkout" />
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );
}
