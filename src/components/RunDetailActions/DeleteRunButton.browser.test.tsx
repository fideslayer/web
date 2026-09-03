import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { runs } from "../../stories/sampleData";
import { DeleteRunButton } from "./RunDetailActions";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let queryClient: QueryClient | undefined;

function renderDeleteRunButton(onDeleted: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  queryClient = new QueryClient();
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="en">
          <DeleteRunButton
            onDeleted={onDeleted}
            run={{ ...runs[0], id: "run-ready", status: "ready" }}
          />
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

test("does not delete when the operator cancels the confirmation", async () => {
  const fetchAction = vi.fn();
  vi.stubGlobal(
    "confirm",
    vi.fn(() => false),
  );
  vi.stubGlobal("fetch", fetchAction);
  renderDeleteRunButton(vi.fn());

  await page.getByRole("button", { name: "Delete run" }).click();

  expect(fetchAction).not.toHaveBeenCalled();
});

test("disables deletion until the confirmed delete request completes", async () => {
  const deleted = vi.fn();
  let completeRequest: (() => void) | undefined;
  const request = new Promise<Response>((resolve) => {
    completeRequest = () => {
      resolve(new Response(JSON.stringify({ ...runs[0], id: "run-ready" })));
    };
  });
  const fetchAction = vi.fn(async () => {
    await Promise.resolve();
    return request;
  });
  vi.stubGlobal(
    "confirm",
    vi.fn(() => true),
  );
  vi.stubGlobal("fetch", fetchAction);
  renderDeleteRunButton(deleted);

  const remove = page.getByRole("button", { name: "Delete run" });
  await remove.click();

  expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
    "/api/v1/runs/run-ready",
    expect.objectContaining({ method: "DELETE" }),
  );
  await expect.element(remove).toBeDisabled();

  if (!completeRequest) throw new Error("Delete request was not initialized");
  completeRequest();

  await vi.waitFor(() => {
    expect(deleted).toHaveBeenCalledOnce();
  });
  await expect.element(remove).toBeEnabled();
});
