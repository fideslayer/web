import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../../i18n";
import type { FlowReport } from "../../../../../../apiTypes";
import { APP_PATHS } from "../../../../../paths";
import { RunReportView, type RunReportViewProps } from "./RunReportView";

// The app header needs the whole signed-in shell; this test covers the report body only.
vi.mock("../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => null,
}));

// next/link needs the Next router, which this test does not mount. A plain anchor keeps the href.
vi.mock("next/link", () => ({
  default: ({
    children,
    className,
    href,
  }: {
    children: ReactNode;
    className?: string;
    href: string;
  }) => (
    <a className={className} href={href}>
      {children}
    </a>
  ),
}));

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function flow(flowId: string, verdict: FlowReport["verdict"]): FlowReport {
  return {
    flow_id: flowId,
    flow_name: `Flow ${flowId}`,
    run_id: `run_${flowId}`,
    verdict,
    steps_passed: verdict === "passed" ? 2 : 1,
    steps_total: 2,
    steps: [],
  };
}

function renderView(props: Partial<RunReportViewProps>) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <RunReportView
        systemId="payments"
        runId="run_1"
        state="go"
        report={{ flows: [], failedFlowIds: [], summary: "" }}
        manifest={[]}
        prUrl={null}
        search=""
        isError={false}
        {...props}
      />
    </I18nProvider>,
  );
}

test("GO shows the green verdict, the pass count and the pull request button", async () => {
  renderView({
    state: "go",
    prUrl: "https://github.com/fideslayer/web/pull/1",
    report: {
      flows: [flow("a", "passed"), flow("b", "passed"), flow("c", "passed")],
      failedFlowIds: [],
      summary: "Checkout works end to end.",
    },
  });

  await expect
    .element(page.getByRole("heading", { level: 1, name: "GO" }))
    .toBeVisible();
  await expect.element(page.getByText("3 of 3 flows passed")).toBeVisible();
  await expect
    .element(page.getByText("Checkout works end to end."))
    .toBeVisible();
  await expect
    .element(page.getByRole("link", { name: /Back to the pull request/ }))
    .toHaveAttribute("href", "https://github.com/fideslayer/web/pull/1");
  await expect.element(page.getByText("Flow a", { exact: true })).toBeVisible();
});

test("the For nerds link points to the metadata page", async () => {
  renderView({
    state: "go",
    report: { flows: [], failedFlowIds: [], summary: "" },
  });

  await expect
    .element(page.getByRole("heading", { level: 1, name: "GO" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("link", { name: /For nerds/ }))
    .toHaveAttribute("href", APP_PATHS.systemRunMetadata("payments", "run_1"));
});

test("NO-GO lists the failed count and marks failed flows", async () => {
  renderView({
    state: "no-go",
    prUrl: "https://github.com/fideslayer/web/pull/2",
    report: {
      flows: [flow("a", "failed"), flow("b", "passed"), flow("c", "failed")],
      failedFlowIds: ["a", "c"],
      summary: "Two flows failed.",
    },
  });

  await expect
    .element(page.getByRole("heading", { level: 1, name: "NO-GO" }))
    .toBeVisible();
  await expect
    .element(
      page.getByRole("heading", {
        name: "Flows · 2 failed",
      }),
    )
    .toBeVisible();
  await expect.element(page.getByText("Flow a", { exact: true })).toBeVisible();
  expect(
    document.querySelector(".run-report-flow-failed")?.textContent,
  ).toContain("Flow a");
  await expect
    .element(page.getByRole("link", { name: /Back to the pull request/ }))
    .toHaveClass("run-report-action-no-go");
});
