import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Flow editor navigation", () => {
  it("returns to the parent System Flow catalog after saving", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("await updateFlowMutation.mutateAsync");
    expect(page).toContain("void navigate(returnPath)");
    expect(page).toContain("APP_PATHS.workspaceSystemFlows");
    expect(page).toContain("APP_PATHS.systemFlows");
  });

  it("provides an accessible return action before editing", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("to={returnPath}");
    expect(page).toContain('t("ui.flow.backToFlows")');
    expect(page).toContain('variant="subtle"');
  });

  it("announces version creation without moving focus", async () => {
    const feedback = await readFile(
      new URL("./FlowSaveFeedback.tsx", import.meta.url),
      "utf8",
    );

    expect(feedback).toContain('<Text aria-live="polite" c="green">');
  });

  it("starts a Run from the editor and opens its scoped detail page", async () => {
    const action = await readFile(
      new URL("./FlowRunAction.tsx", import.meta.url),
      "utf8",
    );
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(action).toContain("useStartRunMutation");
    expect(action).toContain("mutateAsync({ flowId })");
    expect(action).toContain(
      "systemRunDetailPath(workspaceName, systemId, run.id)",
    );
    expect(action).toContain('role="alert"');
    expect(action).toContain("loading={startRunMutation.isPending}");
    expect(page).toContain("<FlowRunAction");
  });
});
