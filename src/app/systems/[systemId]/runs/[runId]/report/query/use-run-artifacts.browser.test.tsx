import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { useRunArtifacts } from "./use-run-artifacts";

const getEvidence = vi.hoisted(() => vi.fn());
vi.mock("../../../../../../../api", () => ({ api: { getEvidence } }));

function Count({ runIds }: { runIds: string[] }) {
  const { rows, pending, failed } = useRunArtifacts(runIds);
  const state = failed ? "failed" : pending ? "pending" : rows.length;
  return <p>{state}</p>;
}

test("reads each run once, however many files it holds, and skips an empty id", async () => {
  getEvidence.mockImplementation((runId: string) =>
    Promise.resolve({
      run: { id: runId, status: "passed" },
      artifact_manifest: Array.from({ length: 120 }, (_, index) => ({
        artifact_id: `${runId}-${index}`,
        kind: "log",
        label: `log ${index}`,
        url: `/artifacts/${runId}/${index}.log`,
      })),
    }),
  );
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);

  // Before the route gives a run id, no request goes out.
  root.render(
    <QueryClientProvider client={new QueryClient()}>
      <Count runIds={[""]} />
    </QueryClientProvider>,
  );
  await expect.poll(() => container.textContent).toBe("0");
  expect(getEvidence).not.toHaveBeenCalled();

  root.render(
    <QueryClientProvider client={new QueryClient()}>
      <Count runIds={["r1", "r2", "r1", ""]} />
    </QueryClientProvider>,
  );
  await expect.poll(() => container.textContent).toBe("240");
  expect(getEvidence).toHaveBeenCalledTimes(2);
  root.unmount();
  container.remove();
});

test("says when a Run is still loading and when it did not load", async () => {
  getEvidence.mockImplementation((runId: string) =>
    runId === "slow"
      ? new Promise(() => {})
      : Promise.reject(new Error("HTTP 500")),
  );
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const render = (runId: string) =>
    root.render(
      <QueryClientProvider client={client}>
        <Count key={runId} runIds={[runId]} />
      </QueryClientProvider>,
    );
  render("slow");
  await expect.poll(() => container.textContent).toBe("pending");
  render("bad");
  await expect.poll(() => container.textContent).toBe("failed");
  root.unmount();
  container.remove();
});

test("logs every failed Run, not only the first", async () => {
  getEvidence.mockImplementation(() => Promise.reject(new Error("HTTP 500")));
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  root.render(
    <QueryClientProvider client={client}>
      <Count runIds={["bad1", "bad2"]} />
    </QueryClientProvider>,
  );
  await expect.poll(() => container.textContent).toBe("failed");
  await expect
    .poll(
      () =>
        logged.mock.calls.filter(([text]) => text === "Artifact unavailable")
          .length,
    )
    .toBe(2);
  logged.mockRestore();
  root.unmount();
  container.remove();
});
