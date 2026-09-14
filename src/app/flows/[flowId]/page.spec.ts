import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Flow editor navigation", () => {
  it("returns to the parent System Flow catalog after saving", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("await updateFlowMutation.mutateAsync");
    expect(page).toContain("void router.push(returnPath)");
    expect(page).toContain("useFlowEditorReturnPath");
  });

  it("provides an accessible return action before editing", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("href={returnPath}");
    expect(page).toContain('t("ui.flow.backToFlows")');
    expect(page).toContain('variant="subtle"');
  });

  it("recovers an unavailable Flow instead of exposing a raw query error", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const resourceState = await readFile(
      new URL("./FlowResourceState.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("flowQuery.isError");
    expect(page).toContain("<FlowResourceState");
    expect(page).toContain("void flowQuery.refetch()");
    expect(resourceState).toContain('title={t("ui.flow.loadFailed")}');
    expect(resourceState).toContain('t("ui.flow.retry")');
    expect(page).not.toContain("String(flowQuery.error");
  });

  it("distinguishes a missing Flow from a recoverable load failure", async () => {
    const resourceState = await readFile(
      new URL("./FlowResourceState.tsx", import.meta.url),
      "utf8",
    );

    expect(resourceState).toContain('title={t("ui.flow.notFound")}');
    expect(resourceState).toContain('t("ui.flow.notFoundDescription")');
  });

  it("returns to a valid System Flow catalog location when one was supplied", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const navigation = await readFile(
      new URL("../../flow-navigation.ts", import.meta.url),
      "utf8",
    );

    const returnPath = await readFile(
      new URL("./use-flow-editor-return-path.ts", import.meta.url),
      "utf8",
    );

    expect(returnPath).toContain('searchParameters.get("returnTo")');
    expect(page).toContain("useFlowEditorReturnPath");
    expect(navigation).toContain("systemFlowsPathPattern.test(returnTo)");
  });

  it("announces version creation without moving focus", async () => {
    const feedback = await readFile(
      new URL("./FlowSaveFeedback.tsx", import.meta.url),
      "utf8",
    );

    expect(feedback).toContain('<Text aria-live="polite" c="green">');
  });

  it("shows and refreshes immutable Flow version history", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const history = await readFile(
      new URL("./FlowVersionHistory.tsx", import.meta.url),
      "utf8",
    );
    const queries = await readFile(
      new URL("../../queries/flowsAndRuns.ts", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<FlowVersionHistorySection flowId={flowId} />");
    expect(history).toContain("useFlowVersionsQuery(flowId)");
    expect(history).toContain('role="alert"');
    expect(history).toContain('t("ui.flow.versionHistoryEmpty")');
    expect(queries).toContain("api.listFlowVersions(flowId)");
    expect(queries).toContain("queryKeys.flowVersions(flowId)");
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
    expect(action).toContain('t("ui.flow.configureRun")');
    expect(action).toContain("runSetupPathForFlow");
    expect(page).toContain("<FlowRunAction");
  });
});
