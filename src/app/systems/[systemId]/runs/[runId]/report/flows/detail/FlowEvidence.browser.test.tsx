import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../../../../i18n";
import { FlowEvidence } from "./FlowEvidence";

// The token never arrives, so a recorded file stays in its loading state.
vi.mock(
  "../../../../../../../../registry/registry-access",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("../../../../../../../../registry/registry-access")
    >()),
    getRegistryAccess: () => new Promise(() => {}),
  }),
);

test("lists a file once, by its title, and says that it loads", async () => {
  const url = "/artifacts/r1/form.png";
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <FlowEvidence
        stepNumber={1}
        failed
        evidence={[url, "The button stayed disabled."]}
        artifacts={{
          rows: [
            {
              key: "form",
              title: "Payment form",
              stepKey: "pay",
              artifact: {
                artifact_id: "a",
                cited_by: [],
                content_type: "image/png",
                kind: "screenshot",
                label: "Payment form",
                object_key: null,
                purpose: "review",
                reason: null,
                requirement: "optional",
                retention_status: "retained",
                status: "ready",
                url,
              },
            },
          ],
        }}
      />
    </I18nProvider>,
  );

  await expect
    .element(page.getByText("Payment form: Loading file…"))
    .toBeVisible();
  await expect
    .element(page.getByText("The button stayed disabled."))
    .toBeVisible();
  expect(container.textContent).not.toContain(url);
  root.unmount();
  container.remove();
});

test("labels a video as a video, not as a screenshot", async () => {
  const url = "/artifacts/r1/run.webm";
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <FlowEvidence stepNumber={2} failed={false} evidence={[url]} />
    </I18nProvider>,
  );

  await expect
    .element(page.getByText("Video · Step 02: Loading file…"))
    .toBeVisible();
  root.unmount();
  container.remove();
});
