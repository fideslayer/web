import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { useRunArtifacts } from "./use-run-artifacts";

const getEvidence = vi.hoisted(() => vi.fn());
vi.mock("../../../../../../../api", () => ({ api: { getEvidence } }));

function Count({ runIds }: { runIds: string[] }) {
  return <p>{useRunArtifacts(runIds).length}</p>;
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
