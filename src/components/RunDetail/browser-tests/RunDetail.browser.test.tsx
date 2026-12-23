import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { ArchiveRunButton } from "../ArchiveRunButton";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let queryClient: QueryClient | undefined;

function renderArchiveRunButton(
  onChanged: () => void,
  archived = false,
  onError: (error: unknown) => void = vi.fn(),
) {
  container = document.createElement("div");
  document.body.append(container);
  queryClient = new QueryClient();
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="en">
          <ArchiveRunButton
            archived={archived}
            onChanged={onChanged}
            onError={onError}
            runId="run-ready"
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
  vi.unstubAllGlobals();
});

test("disables archiving until the archive request completes", async () => {
  const changed = vi.fn();
  let completeRequest: (() => void) | undefined;
  const request = new Promise<Response>((resolve) => {
    completeRequest = () => resolve(Response.json({ id: "run-ready" }));
  });
  const fetchAction = vi.fn(async () => request);
  vi.stubGlobal("fetch", fetchAction);
  renderArchiveRunButton(changed);

  const archive = page.getByRole("button", { name: "Manual run actions" });
  await archive.click();
  expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
    "/api/v1/runs/run-ready/archive",
    expect.objectContaining({ method: "POST" }),
  );
  await expect.element(archive).toBeDisabled();

  if (!completeRequest) throw new Error("Archive request was not initialized");
  completeRequest();
  await vi.waitFor(() => expect(changed).toHaveBeenCalledOnce());
  await expect.element(archive).toBeEnabled();
});

test("disables unarchiving until the unarchive request completes", async () => {
  const changed = vi.fn();
  let completeRequest: (() => void) | undefined;
  const request = new Promise<Response>((resolve) => {
    completeRequest = () => resolve(Response.json({ id: "run-ready" }));
  });
  const fetchAction = vi.fn(async () => request);
  vi.stubGlobal("fetch", fetchAction);
  renderArchiveRunButton(changed, true);

  const unarchive = page.getByRole("button", { name: "Manual run actions" });
  await expect.element(unarchive).toHaveTextContent("Re-run manually");
  await unarchive.click();
  expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
    "/api/v1/runs/run-ready/unarchive",
    expect.objectContaining({ method: "POST" }),
  );
  await expect.element(unarchive).toBeDisabled();

  if (!completeRequest)
    throw new Error("Unarchive request was not initialized");
  completeRequest();
  await vi.waitFor(() => expect(changed).toHaveBeenCalledOnce());
  await expect.element(unarchive).toBeEnabled();
});

test("reports archive request failures through the supplied error boundary", async () => {
  const error = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("offline", { status: 503 })),
  );
  renderArchiveRunButton(vi.fn(), false, error);

  await page.getByRole("button", { name: "Manual run actions" }).click();

  await vi.waitFor(() => {
    expect(error).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ message: "offline" }),
    );
  });
});

test("reports unarchive request failures through the supplied error boundary", async () => {
  const error = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("offline", { status: 503 })),
  );
  renderArchiveRunButton(vi.fn(), true, error);

  await page.getByRole("button", { name: "Manual run actions" }).click();

  await vi.waitFor(() => {
    expect(error).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ message: "offline" }),
    );
  });
});
