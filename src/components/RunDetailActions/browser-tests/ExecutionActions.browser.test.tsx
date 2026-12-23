import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import type { Run } from "../../../api";
import { I18nProvider } from "../../../i18n";
import { runs } from "../../../stories/sampleData";
import { ExecutionActions } from "../ExecutionActions";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

const readyRun: Run = { ...runs[0], id: "run-ready", status: "ready" };

function renderExecutionActions(
  onChanged: () => void,
  onError: (message: string) => void,
) {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <ExecutionActions
          onChanged={onChanged}
          onError={onError}
          run={readyRun}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  vi.unstubAllGlobals();
});

test("runs locally and prevents duplicate execution while the request is pending", async () => {
  const changed = vi.fn();
  let completeRequest: (() => void) | undefined;
  const request = new Promise<Response>((resolve) => {
    completeRequest = () => {
      resolve(Response.json(readyRun));
    };
  });
  const fetchAction = vi.fn(async () => {
    await Promise.resolve();
    return request;
  });
  vi.stubGlobal("fetch", fetchAction);
  renderExecutionActions(changed, vi.fn());

  const local = page.getByRole("button", {
    name: "Run with my local agent",
  });
  const remote = page.getByRole("button", { name: "Run remotely" });

  await local.click();

  expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
    "/api/v1/runs/run-ready/execute",
    expect.objectContaining({
      body: JSON.stringify({ execution_target: "local_agent" }),
      method: "POST",
    }),
  );
  await expect.element(local).toBeDisabled();
  await expect.element(remote).toBeDisabled();

  if (!completeRequest)
    throw new Error("Execution request was not initialized");
  completeRequest();

  await vi.waitFor(() => {
    expect(changed).toHaveBeenCalledOnce();
  });
  await expect.element(local).toBeEnabled();
});

test("shows the request failure through the supplied error boundary", async () => {
  const error = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      await Promise.resolve();
      return new Response("offline", { status: 503 });
    }),
  );
  renderExecutionActions(vi.fn(), error);

  await page.getByRole("button", { name: "Run remotely" }).click();

  await vi.waitFor(() => {
    expect(error).toHaveBeenCalledExactlyOnceWith("Error: offline");
  });
});

test("reenables local execution after a failed request so the operator can retry", async () => {
  const changed = vi.fn();
  const error = vi.fn();
  let attempt = 0;
  const fetchAction = vi.fn(async () => {
    attempt += 1;
    if (attempt === 1) return new Response("offline", { status: 503 });
    return Response.json(readyRun);
  });
  vi.stubGlobal("fetch", fetchAction);
  renderExecutionActions(changed, error);

  const local = page.getByRole("button", {
    name: "Run with my local agent",
  });
  await local.click();

  await vi.waitFor(() => {
    expect(error).toHaveBeenCalledExactlyOnceWith("Error: offline");
  });
  await expect.element(local).toBeEnabled();

  await local.click();

  await vi.waitFor(() => {
    expect(changed).toHaveBeenCalledOnce();
  });
  expect(fetchAction).toHaveBeenCalledTimes(2);
});
