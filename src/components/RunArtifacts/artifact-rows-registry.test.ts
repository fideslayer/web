import { expect, it } from "vitest";
import { artifactRows } from "./artifact-rows";

// The registry may send no planned artifacts and no step keys: the rows must still show the files.
it("shows a file of a Run without a plan or step keys", () => {
  const url = "/artifacts/r1/home.png";
  const artifact = {
    artifact_id: "home",
    cited_by: [],
    content_type: "image/png",
    kind: "screenshot",
    label: "Home",
    object_key: null,
    purpose: "review",
    reason: null,
    requirement: "optional",
    retention_status: "retained",
    status: "ready",
    url,
  };
  const rows = artifactRows([
    { runId: "r1", manifest: [artifact], plan: null },
  ]);
  expect(rows.map((row) => [row.title, row.artifact?.url])).toEqual([
    ["Home", url],
  ]);
});
