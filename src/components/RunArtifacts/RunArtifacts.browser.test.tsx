import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { CLIP, SHOT } from "../../stories/run-artifacts/mediaFixtures";
import { RunArtifacts } from "./RunArtifacts";
import { artifactRows } from "./artifact-rows";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
});

function file(label: string, contentType: string, url: string) {
  return {
    artifact_id: label,
    cited_by: [],
    content_type: contentType,
    kind: "screenshot",
    label,
    object_key: null,
    purpose: "review" as const,
    reason: null,
    requirement: "optional" as const,
    retention_status: "retained" as const,
    status: "ready" as const,
    url,
  };
}

test("shows images inline, plays video, links every file and marks a missing one", async () => {
  const rows = artifactRows([
    {
      runId: "r1",
      manifest: [
        file("Recording", "video/webm", CLIP),
        file("Home", "image/png", SHOT),
      ],
      plan: {
        status: "approved",
        approved_by_kind: "agent",
        created_at: "2026-12-26T00:00:00Z",
        areas: [
          {
            id: "a",
            kind: "code",
            title: "a",
            files: [],
            flow_id: "a",
            flow_name: "a",
            decision: "covered",
            not_applicable_reason: null,
            proposed_flow: null,
            artifacts: [
              { step_key: "build", kind: "build_log", title: "Build log" },
            ],
          },
        ],
      },
    },
  ]);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <RunArtifacts rows={rows} />
    </I18nProvider>,
  );

  await expect.element(page.getByRole("img", { name: "Home" })).toBeVisible();
  await expect.element(page.getByText("Missing")).toBeVisible();
  await expect.element(page.getByText("Build log")).toBeVisible();
  expect(container.textContent).not.toContain("Step build");
  await expect
    .element(page.getByRole("link", { name: /Open Recording/ }))
    .toHaveAttribute("href", CLIP);

  const video = container.querySelector("video")!;
  expect(video.controls).toBe(true);
  await expect.poll(() => video.getAttribute("src")).toBe(CLIP);
  video.muted = true;
  await video.play();
  await expect.poll(() => video.currentTime).toBeGreaterThan(0.2);
});

test("says when a file or the list does not load", async () => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <RunArtifacts
        rows={artifactRows([
          {
            runId: "r1",
            manifest: [file("Broken", "image/png", "data:image/png,x")],
          },
        ])}
        pending
        failed={{
          reason: "offline",
          traceCode: "TRACE1622",
          traceId: null,
          spanId: null,
        }}
      />
    </I18nProvider>,
  );

  await expect
    .element(page.getByText("Broken: This file did not load."))
    .toBeVisible();
  await expect.element(page.getByText("Loading evidence files…")).toBeVisible();
  await expect
    .element(page.getByText(/Some evidence files did not load/))
    .toBeVisible();
});
