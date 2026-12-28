import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { ArtifactLink } from "./ArtifactLink";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  vi.unstubAllGlobals();
});

test("shows the cause and trace code on screen when an artifact does not open", async () => {
  // No tab opens, so the failure is the only result the user sees.
  vi.stubGlobal("open", () => null);
  const name = "Home";
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <ArtifactLink url="/artifacts/run/shot.png">{name}</ArtifactLink>
    </I18nProvider>,
  );

  await page.getByRole("button", { name }).click();

  await expect
    .element(page.getByText("Trace code", { exact: false }))
    .toBeVisible();
  await expect
    .element(page.getByText("The rest of this run is still here."))
    .toBeVisible();
});
