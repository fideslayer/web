import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { runs } from "../../../stories/sampleData";
import { DeleteRunButton } from "../DeleteRunButton";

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

test("does not delete when the operator cancels the confirmation dialog", async () => {
  const fetchAction = vi.fn();
  vi.stubGlobal("fetch", fetchAction);
  renderDeleteRunButton(vi.fn());

  await page.getByRole("button", { name: "Delete run" }).click();
  await expect
    .element(page.getByRole("dialog", { name: "Delete run" }))
    .toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  expect(fetchAction).not.toHaveBeenCalled();
});

test("keeps the confirmation dialog pending until the delete request completes", async () => {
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
  vi.stubGlobal("fetch", fetchAction);
  renderDeleteRunButton(deleted);

  const remove = page.getByRole("button", { name: "Delete run" });
  await remove.click();
  const dialog = page.getByRole("dialog", { name: "Delete run" });
  const confirm = dialog.getByRole("button", { name: "Delete run" });
  await confirm.click();

  await vi.waitFor(() => {
    expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
      "/api/v1/runs/run-ready",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
  await expect.element(confirm).toBeDisabled();
  await expect
    .element(dialog.getByRole("button", { name: "Cancel" }))
    .toBeDisabled();

  if (!completeRequest) throw new Error("Delete request was not initialized");
  completeRequest();

  await vi.waitFor(() => {
    expect(deleted).toHaveBeenCalledOnce();
  });
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});

test("keeps the dialog open and explains a failed delete", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("Registry is unavailable"))),
  );
  renderDeleteRunButton(vi.fn());

  await page.getByRole("button", { name: "Delete run" }).click();
  await page
    .getByRole("dialog", { name: "Delete run" })
    .getByRole("button", { name: "Delete run" })
    .click();

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Registry is unavailable");
  await expect
    .element(page.getByRole("dialog", { name: "Delete run" }))
    .toBeVisible();
});
