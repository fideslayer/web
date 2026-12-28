import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { runs } from "../../../stories/sampleData";
import { StopRunButton } from "../RunDetailActions";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let queryClient: QueryClient | undefined;

function renderStopRunButton(onChanged: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  queryClient = new QueryClient();
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="en">
          <StopRunButton onChanged={onChanged} run={runs[0]} />
        </I18nProvider>
      </QueryClientProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  queryClient?.clear();
  root = undefined;
  container = undefined;
  queryClient = undefined;
  vi.unstubAllGlobals();
});

test("disables the stop action until the run stop request completes", async () => {
  const changed = vi.fn();
  let completeRequest: (() => void) | undefined;
  const request = new Promise<Response>((resolve) => {
    completeRequest = () => {
      resolve(new Response(null, { status: 204 }));
    };
  });
  const fetchAction = vi.fn(async () => {
    await Promise.resolve();
    return request;
  });
  vi.stubGlobal("fetch", fetchAction);
  renderStopRunButton(changed);

  const stop = page.getByRole("button").filter({ hasText: "Stop run" });
  await stop.click();

  expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
    "/api/v1/runs/run-running/stop",
    expect.objectContaining({
      body: JSON.stringify({}),
      method: "POST",
    }),
  );
  await expect.element(stop).toBeDisabled();

  if (!completeRequest) throw new Error("Stop request was not initialized");
  completeRequest();

  await vi.waitFor(() => {
    expect(changed).toHaveBeenCalledOnce();
  });
  await expect.element(stop).toBeEnabled();
});

test("reenables the stop action after a failed request so the operator can retry", async () => {
  const changed = vi.fn();
  let attempt = 0;
  const fetchAction = vi.fn(async () => {
    attempt += 1;
    if (attempt === 1) return new Response("offline", { status: 503 });
    return new Response(null, { status: 204 });
  });
  vi.stubGlobal("fetch", fetchAction);
  renderStopRunButton(changed);

  const stop = page.getByRole("button").filter({ hasText: "Stop run" });
  await page.getByRole("button").filter({ hasText: "Stop run" }).click();

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Error: offline");
  await expect.element(stop).toBeEnabled();
  await stop.click();

  await vi.waitFor(() => {
    expect(changed).toHaveBeenCalledOnce();
  });
  await expect
    .poll(() => container?.querySelector('[role="alert"]'))
    .toBeNull();
  expect(fetchAction).toHaveBeenCalledTimes(2);
});
