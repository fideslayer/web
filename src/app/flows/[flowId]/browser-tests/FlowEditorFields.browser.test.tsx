import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { FlowEditorFields } from "../FlowEditorFields";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("forwards Flow name and instructions edits to the editor callbacks", async () => {
  const changeName = vi.fn();
  const changeInstructions = vi.fn();
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <FlowEditorFields
          isLoadingReports={false}
          isReportsUnavailable={false}
          name="Release readiness"
          onChangeName={changeName}
          onChangeReportIds={() => undefined}
          onChangeInstructions={changeInstructions}
          onRetryReports={() => undefined}
          reportIds={[]}
          reports={[]}
          instructions="Check the release"
        />
      </I18nProvider>
    </MantineProvider>,
  );

  await page.getByRole("textbox", { name: "Name" }).fill("Deploy readiness");
  await page
    .getByRole("textbox", { name: "Instructions" })
    .fill("Verify the production deployment");

  expect(changeName).toHaveBeenLastCalledWith("Deploy readiness");
  expect(changeInstructions).toHaveBeenLastCalledWith(
    "Verify the production deployment",
  );
});
