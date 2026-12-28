import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { ArchiveRunButton } from "../ArchiveRunButton";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let queryClient: QueryClient | undefined;

function renderArchiveRunButton(onChanged: () => void, archived = false) {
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
            onError={() => undefined}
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

test("archives through Enter keyboard activation", async () => {
  const changed = vi.fn();
  const fetchAction = vi.fn(async () => Response.json({ id: "run-ready" }));
  vi.stubGlobal("fetch", fetchAction);
  renderArchiveRunButton(changed);

  await userEvent.tab();
  const archive = page.getByRole("button", { name: "Manual run actions" });
  await expect.element(archive).toHaveFocus();
  await userEvent.keyboard("{Enter}");

  await vi.waitFor(() => {
    expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
      "/api/v1/runs/run-ready/archive",
      expect.objectContaining({ method: "POST" }),
    );
    expect(changed).toHaveBeenCalledOnce();
  });
});

test("unarchives through Space keyboard activation", async () => {
  const changed = vi.fn();
  const fetchAction = vi.fn(async () => Response.json({ id: "run-ready" }));
  vi.stubGlobal("fetch", fetchAction);
  renderArchiveRunButton(changed, true);

  await userEvent.tab();
  const unarchive = page.getByRole("button", { name: "Manual run actions" });
  await expect.element(unarchive).toHaveFocus();
  await userEvent.keyboard(" ");

  await vi.waitFor(() => {
    expect(fetchAction).toHaveBeenCalledExactlyOnceWith(
      "/api/v1/runs/run-ready/unarchive",
      expect.objectContaining({ method: "POST" }),
    );
    expect(changed).toHaveBeenCalledOnce();
  });
});
