import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { flows } from "../../stories/sampleData";
import { ChangeCoverageBoard } from "./ChangeCoverageBoard";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("retries the same Flow after its Run start request fails", async () => {
  const startedFlowIds: string[] = [];
  let attempt = 0;
  const startRun: ChangeCoverageBoardProps["onStartRun"] = async (flowId) => {
    startedFlowIds.push(flowId);
    attempt += 1;
    if (attempt === 1) throw new Error("Registry is unavailable");
  };
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <MemoryRouter>
        <I18nProvider initialLocale="en">
          <ChangeCoverageBoard
            flows={[flows[0]]}
            onOpenRun={() => undefined}
            onStartRun={startRun}
            runs={[]}
          />
        </I18nProvider>
      </MemoryRouter>
    </MantineProvider>,
  );

  await page.getByRole("button", { name: "Start run" }).click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("We could not start this Run");

  await page.getByRole("button", { name: "Retry coverage" }).click();
  await expect.poll(() => startedFlowIds).toHaveLength(2);
  expect(startedFlowIds).toEqual([flows[0].id, flows[0].id]);
});

type ChangeCoverageBoardProps = Parameters<typeof ChangeCoverageBoard>[0];
