import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { runQueryOptions } from "./runDetails";

const { getRun } = vi.hoisted(() => ({ getRun: vi.fn() }));

vi.mock("../../api", () => ({ api: { getRun } }));

it("loads the run of the verdict page with no failing request", async () => {
  getRun.mockImplementation(async (runId: string) => {
    if (!runId) throw new Error("empty run id");
    return { id: runId, status: "ready" };
  });
  const client = new QueryClient();
  const observer = new QueryObserver(client, runQueryOptions("", {}));
  let failing = 0;
  const unsubscribe = observer.subscribe((result) => {
    if (result.isError) failing++;
  });

  // Before the run id is ready, the page must not read the run.
  expect(getRun).not.toHaveBeenCalled();

  observer.setOptions(runQueryOptions("run-1", {}));
  await vi.waitFor(() =>
    expect(observer.getCurrentResult().isSuccess).toBe(true),
  );

  expect(getRun).toHaveBeenCalledTimes(1);
  expect(getRun).toHaveBeenCalledWith("run-1");
  expect(failing).toBe(0);

  unsubscribe();
  client.clear();
});
