import { describe, expect, it } from "vitest";
import { verdictLines } from "./verdict-lines";

// Echo translators: the key plus its variables, so each test reads which strings were picked.
const echo = (key: string, variables: Record<string, string | number> = {}) =>
  Object.keys(variables).length ? `${key}${JSON.stringify(variables)}` : key;

const link = {
  runId: "run_1",
  runHref: "/systems/sys_1/runs/run_1",
  repository: "fideslayer/web",
  pr: "718",
  sha: "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678",
};

describe("verdictLines", () => {
  it("shows the PR and the short head on GO, and links back to the pull request", () => {
    expect(verdictLines({ ...link, state: "go" }, echo, echo)).toEqual({
      subtitle:
        'ui.enforcementOff.subtitlePr{"pr":"718"} · ui.runVerdict.headSha{"sha":"a1b2c3d"}',
      body: "",
      action: {
        href: "https://github.com/fideslayer/web/pull/718",
        label: "ui.enforcementOff.backToPr",
        icon: "back",
      },
    });
  });

  it("adds do not merge on NO-GO and sends the action to the run", () => {
    const lines = verdictLines({ ...link, state: "no-go" }, echo, echo);
    expect(lines.subtitle).toBe(
      'ui.enforcementOff.subtitlePr{"pr":"718"} · ui.enforcementOff.doNotMerge · ui.runVerdict.headSha{"sha":"a1b2c3d"}',
    );
    expect(lines.action).toEqual({
      href: link.runHref,
      label: "ui.enforcementOff.seeWhatFailed",
      icon: "forward",
    });
  });

  it("falls back to the run line and hides the back button on GO without PR params", () => {
    const lines = verdictLines(
      { ...link, repository: "", pr: "", sha: "", state: "go" },
      echo,
      echo,
    );
    expect(lines.subtitle).toBe('ui.runVerdict.subtitleRun{"runId":"run_1"}');
    expect(lines.action).toBeNull();
  });

  it("keeps the open run link for other states without PR params", () => {
    const lines = verdictLines(
      { ...link, repository: "", pr: "", sha: "", state: "running" },
      echo,
      echo,
    );
    expect(lines.action).toEqual({
      href: link.runHref,
      label: "ui.runVerdict.openRun",
      icon: "none",
    });
  });

  it("hides the back button on GO when only the repository is known", () => {
    const lines = verdictLines(
      { ...link, pr: "", sha: "", state: "go" },
      echo,
      echo,
    );
    expect(lines.action).toBeNull();
  });

  it("hides the back button on GO when only the PR number is known", () => {
    const lines = verdictLines(
      { ...link, repository: "", state: "go" },
      echo,
      echo,
    );
    expect(lines.action).toBeNull();
  });

  it("keeps see what failed on NO-GO without PR params", () => {
    const lines = verdictLines(
      { ...link, repository: "", pr: "", sha: "", state: "no-go" },
      echo,
      echo,
    );
    expect(lines.action).toEqual({
      href: link.runHref,
      label: "ui.enforcementOff.seeWhatFailed",
      icon: "forward",
    });
  });

  it("names the state body for pending review only when one exists", () => {
    expect(
      verdictLines({ ...link, state: "pending-review" }, echo, echo).body,
    ).toBe("ui.runVerdict.pendingReviewBody");
    expect(verdictLines({ ...link, state: "running" }, echo, echo).body).toBe(
      "",
    );
  });

  it("ends the NO-GO subtitle with the failed flow count", () => {
    const lines = verdictLines(
      { ...link, state: "no-go", flowCounts: { failed: 3, total: 5 } },
      echo,
      echo,
    );
    expect(lines.subtitle).toBe(
      'ui.enforcementOff.subtitlePr{"pr":"718"} · ui.enforcementOff.doNotMerge · ui.runVerdict.headSha{"sha":"a1b2c3d"} · ui.runVerdict.flowsFailedLine{"failed":"3","total":"5"}',
    );
  });

  it("ends the NO-GO subtitle with zero failed of the flows", () => {
    const lines = verdictLines(
      { ...link, state: "no-go", flowCounts: { failed: 0, total: 5 } },
      echo,
      echo,
    );
    expect(lines.subtitle).toBe(
      'ui.enforcementOff.subtitlePr{"pr":"718"} · ui.enforcementOff.doNotMerge · ui.runVerdict.headSha{"sha":"a1b2c3d"} · ui.runVerdict.flowsFailedLine{"failed":"0","total":"5"}',
    );
  });

  it("ignores the flow count on GO", () => {
    expect(
      verdictLines(
        { ...link, state: "go", flowCounts: { failed: 3, total: 5 } },
        echo,
        echo,
      ).subtitle,
    ).toBe(
      'ui.enforcementOff.subtitlePr{"pr":"718"} · ui.runVerdict.headSha{"sha":"a1b2c3d"}',
    );
  });

  it("names a loading line and an error line for the gate, never PENDING", () => {
    expect(
      verdictLines({ ...link, state: "gate-loading" }, echo, echo).body,
    ).toBe("ui.runVerdict.gateLoadingBody");
    expect(
      verdictLines({ ...link, state: "gate-error" }, echo, echo).body,
    ).toBe("ui.runVerdict.gateErrorBody");
  });
});
