import { execFileSync, spawn } from "node:child_process";
import net from "node:net";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import playwright from "playwright";
import {
  collectHeaderMetrics,
  collectMobileOverflowMetrics,
  removeFloatingElementsOutsideLayout,
} from "./mobile-overflow-metrics.mjs";

const { chromium } = playwright;
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const appRoot = fileURLToPath(new URL("..", import.meta.url));
// A fixed port collided with another session's dev server; pick a free one.
const port = Number(process.env.SMOKE_PORT ?? (await freePort()));
const baseUrl = `http://127.0.0.1:${port}`;
// Cold Next dev compiles of one route can take over 100 s on a loaded box.
const navigationTimeoutMs = Number(
  process.env.SMOKE_NAVIGATION_TIMEOUT_MS ?? 180_000,
);
const screenshotTheme =
  process.env.SCREENSHOT_THEME === "light" ? "light" : "dark";
const screenshotDir = await mkdtemp(
  join(tmpdir(), "fideslayer-mobile-overflow-"),
);
const agentScreenshot = join(
  appRoot,
  "src",
  "agent",
  "screenshots",
  screenshotTheme === "dark"
    ? "agent-mobile.png"
    : `agent-mobile-${screenshotTheme}.png`,
);
const agentDesktopScreenshot = join(
  appRoot,
  "src",
  "agent",
  "screenshots",
  screenshotTheme === "dark"
    ? "agent-desktop.png"
    : `agent-desktop-${screenshotTheme}.png`,
);
const longToken =
  "super-long-unbroken-mobile-overflow-regression-token-".repeat(10);
const mobileViewports = [
  { label: "portrait", width: 390, height: 844 },
  { label: "landscape", width: 844, height: 390 },
];
const headerViewports = [
  { label: "phone", width: 320, height: 720 },
  ...mobileViewports,
  { label: "tablet", width: 768, height: 1024 },
  { label: "desktop", width: 1280, height: 800 },
];

const flow = {
  id: "flow-long",
  name: `Release readiness flow ${longToken}`,
  site_url: `https://example.com/${longToken}`,
  environments: {
    [`preview-${longToken}`]: {
      initial_prompt: `Open https://preview.example.com/${longToken} and verify the release-critical path.`,
      runtime: "kubernetes",
      system_name: `system-${longToken}`,
    },
  },
  goal: `Verify ${longToken}`,
  auth_hint: null,
  success_hint: null,
  report_template: null,
  agent_count: 2,
  agent_roles: ["visual", "runtime"],
  created_at: "2026-01-01T00:00:00.000Z",
};
const workspaceReport = {
  id: "report-long",
  workspace_id: "development",
  name: `Release decision report ${longToken}`,
  description: `A detailed report description ${longToken}`,
  template: {
    blocks: [
      {
        id: "summary",
        type: "markdown",
        value: `Release summary ${longToken}`,
      },
    ],
  },
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};
const tokenAttributeProfile = {
  requested_capabilities: ["read", "write"],
  effective_capabilities: ["read", "write"],
  can_request_write: true,
  updated_at: "2026-01-01T00:00:00.000Z",
};
const run = {
  id: "run-long",
  flow_id: flow.id,
  status: "done",
  confidence: 0.86,
  agent_result: 0.82,
  agent_summary: `Summary ${longToken}`,
  report: `Report ${longToken}\nhttps://artifact.example.com/${longToken}`,
  report_answers: { verdict: "pass", reason: longToken },
  blocked_bucket: null,
  review_decision: null,
  review_note: null,
  created_at: "2026-01-01T00:00:00.000Z",
  finished_at: "2026-01-01T00:05:00.000Z",
  reviewed_at: null,
  archived_at: null,
  trigger: "manual",
  environment_key: `preview-${longToken}`,
};
const historyFlow = {
  ...flow,
  id: "flow-history",
  system_id: "checkout",
  name: "Checkout history flow",
  environments: {
    checkout: {
      initial_prompt: `Verify checkout ${longToken}`,
      runtime: "kubernetes",
      system_name: "checkout",
    },
  },
};
const historyRuns = Array.from({ length: 11 }, (_, index) => ({
  ...run,
  id: `history-run-${String(index + 1).padStart(2, "0")}-${longToken}`,
  flow_id: historyFlow.id,
  status: index === 10 ? "failed" : "done",
  review_decision: index === 10 ? "block" : null,
  created_at: `2026-01-${String(index + 1).padStart(2, "0")}T00:00:00.000Z`,
  environment_key: "checkout",
}));
const evidence = {
  run,
  logs: [`log ${longToken}`],
  artifacts: [
    {
      content_type: "image/png",
      kind: "screenshot",
      name: `screenshot-${longToken}.png`,
      path: `/tmp/runs/${run.id}/screenshot.png`,
      url: `https://example.com/${longToken}.png`,
    },
  ],
  artifact_summary: [
    {
      kind: "screenshot",
      label: `Screenshot ${longToken}`,
      status: "ready",
      requirement: "required",
      url: `https://example.com/${longToken}.png`,
      reason: null,
    },
  ],
  artifact_manifest: [],
  artifact_status: "ready",
  run_timeline: [
    {
      event_type: "report_ready",
      label: `Ready ${longToken}`,
      occurred_at: "2026-01-01T00:05:00.000Z",
      source: "server",
      artifact_url: null,
      detail: longToken,
    },
  ],
  run_progress: [
    {
      phase: "queued",
      label: "Queued",
      detail: longToken,
      state: "complete",
      proof: longToken,
    },
    {
      phase: "report_ready",
      label: "Report ready",
      detail: longToken,
      state: "complete",
      proof: longToken,
    },
  ],
  trace: {
    status: "ready",
    reason: null,
    run_id: run.id,
    trace_url: `https://trace.example.com/${longToken}`,
  },
  comparison: {
    verdict: "improved",
    current_run_id: run.id,
    baseline_run_id: "run-baseline",
    comparison_key: {
      flow_id: flow.id,
      flow_version: "release_readiness",
      environment_key: run.environment_key,
    },
    baseline_selection: {
      strategy: "latest_completed_prior_same_comparison_key",
      selected_completed_at: "2025-12-31T00:05:00.000Z",
      reason: null,
    },
    baseline_run: {
      run_id: "run-baseline",
      status: "failed",
      agent_result: 0.2,
      environment_key: run.environment_key,
      completed_at: "2025-12-31T00:05:00.000Z",
    },
    current_run: {
      run_id: run.id,
      status: run.status,
      agent_result: run.agent_result,
      environment_key: run.environment_key,
      completed_at: run.finished_at,
    },
    meaningful_changes: [
      {
        change_type: "status",
        label: `Run status ${longToken}`,
        baseline: "failed",
        current: "done",
      },
    ],
    evidence_links: [
      {
        label: `Evidence ${longToken}`,
        current_url: `/api/v1/runs/${run.id}/evidence`,
        baseline_url: "/api/v1/runs/run-baseline/evidence",
      },
    ],
    recommended_action: "no_action",
    comparison_status: "complete",
    reason: null,
  },
  parallelism: {
    agent_policy: {
      requested_agent_count: 2,
      effective_agent_count: 2,
      roles: [
        {
          agent_run_id: `${run.id}-primary`,
          role: "primary_path",
          mission: `Verify ${longToken}`,
        },
      ],
      parallelism_status: "complete",
      degraded_reason: null,
    },
    agent_outcomes: [
      {
        agent_run_id: `${run.id}-primary`,
        role: "primary_path",
        status: "done",
        verdict: "passed",
        summary: `Passed ${longToken}`,
        evidence_refs: [],
        degraded_reason: null,
      },
    ],
    merge_notes: [],
    parallelism_status: "complete",
  },
  parent_review: {
    verdict: "pass",
    recommended_action: "no_action",
    summary: `Review ${longToken}`,
    agent_outcomes: [
      {
        agent_run_id: `${run.id}-primary`,
        role: "primary_path",
        status: "done",
        verdict: "passed",
        summary: `Passed ${longToken}`,
        evidence_refs: [],
        degraded_reason: null,
      },
    ],
    merge_notes: [],
  },
  adapter_status: {
    adapter_status: "available",
    namespace: `preview-${longToken}`,
    job_name: `fideslayer-run-${run.id}`,
    job_status: "complete",
    pod_status_summary: "1 pod completed",
    artifact_status: "available",
    last_transition_at: run.finished_at,
    reason: null,
    message: `Evidence uploaded ${longToken}`,
    diagnostic_refs: [],
  },
  langsmith: null,
  manager: { current: null, last_result: null },
};

const server = spawn(
  "pnpm",
  ["dev", "--hostname", "127.0.0.1", "--port", String(port)],
  {
    cwd: appRoot,
    detached: true,
    env: {
      ...process.env,
      VITE_DEV_AUTH_BYPASS: "true",
      VITE_SCREENSHOT_MODE: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
const logs = [];
server.stdout.on("data", (chunk) => logs.push(chunk.toString()));
server.stderr.on("data", (chunk) => logs.push(chunk.toString()));

try {
  await waitForServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  page.setDefaultNavigationTimeout(navigationTimeoutMs);
  await page.addInitScript((theme) => {
    localStorage.setItem("fideslayer:web:theme", theme);
    sessionStorage.setItem(
      "fideslayer.passwordless.session",
      JSON.stringify({
        accessToken: "screenshot-test-token",
        email: "screenshot@example.com",
        expiresAt: Date.now() + 3_600_000,
      }),
    );
  }, screenshotTheme);
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/copilotkit") {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ available: false }),
      });
      return;
    }
    const body =
      path === "/api/v1/systems"
        ? []
        : path === "/api/v1/flows"
          ? [flow, historyFlow]
          : path === "/api/v1/reports"
            ? []
            : path === "/api/v1/workspaces/development/reports"
              ? [workspaceReport]
              : path === "/api/v1/workspaces/development/reports/report-long"
                ? workspaceReport
                : path === "/api/v1/reports/report-long/versions"
                  ? []
                  : path === "/api/v1/token-attribute-profile"
                    ? tokenAttributeProfile
                    : path === "/api/v1/runs"
                      ? [run, ...historyRuns]
                      : path === "/api/v1/validations"
                        ? []
                        : path === "/api/v1/settings/environments"
                          ? { environments: flow.environments }
                          : path === `/api/v1/runs/${run.id}/evidence`
                            ? evidence
                            : {};
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });

  const shellRoute = "/systems/checkout";
  const runSetupRoute = "/runs/new";
  const workspaceReportsRoute = "/development/reports";
  const workspaceReportRoute = "/development/reports/report-long";
  const tokenAccessRoute = "/user-settings/token-access";
  const runDetailRoute = `/runs/${run.id}`;
  const runHistoryRoute = "/systems/checkout/runs/history";
  const routes = [
    shellRoute,
    "/",
    "/workspaces/development/systems/checkout/flow/new",
    runSetupRoute,
    workspaceReportsRoute,
    workspaceReportRoute,
    runDetailRoute,
    runHistoryRoute,
    "/settings",
    "/user-settings",
    tokenAccessRoute,
    "/systems/demo-system/environments",
    "/release-review",
  ];
  const failures = [];
  for (const viewport of mobileViewports) {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await page.goto(`${baseUrl}${route}`, { waitUntil: "load" });
      await page.waitForTimeout(700);
      if (route === shellRoute) {
        await page
          .getByRole("button", { name: "Open FidesLayer agent" })
          .waitFor({ state: "visible", timeout: 10_000 });
      }
      await removeFloatingElementsOutsideLayout(page);
      const metrics = await collectMobileOverflowMetrics(page);
      const screenshotName =
        route === shellRoute
          ? `shell-${viewport.label}.png`
          : `${viewport.label}-${route.replaceAll("/", "_") || "home"}.png`;
      const screenshotPath = join(screenshotDir, screenshotName);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      if (route === shellRoute && viewport.label === "portrait") {
        const agentLocator = page.locator(".agent-sidebar");
        const agentBounds =
          (await agentLocator.count()) > 0
            ? await agentLocator.boundingBox()
            : null;
        if (agentBounds)
          await page.screenshot({ path: agentScreenshot, clip: agentBounds });
      }
      console.log(JSON.stringify(metrics));
      if (
        metrics.docScrollWidth > metrics.innerWidth + 1 ||
        metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
        metrics.agentSidebarBottom > metrics.innerHeight + 1 ||
        (route === shellRoute && !metrics.mobileAgentLauncherVisible) ||
        metrics.agentAddButtonVisible ||
        (metrics.agentSidebarBottom > 0 &&
          !metrics.mobileAgentLauncherVisible &&
          metrics.suggestedPromptCount < 3) ||
        (metrics.agentChatInputBottom > 0 &&
          metrics.agentChatInputBottom < metrics.agentChatBottom - 100) ||
        metrics.theme !== screenshotTheme ||
        metrics.overflowing.length
      ) {
        failures.push(metrics);
      }
    }
    await assertRunSetupSteps(page, baseUrl, runSetupRoute, viewport, failures);
    await assertWorkspaceReportStates(
      page,
      baseUrl,
      workspaceReportsRoute,
      workspaceReportRoute,
      viewport,
      failures,
    );
    await assertTokenAccessConfirmation(
      page,
      baseUrl,
      tokenAccessRoute,
      viewport,
      failures,
    );
    await assertRunDetailState(
      page,
      baseUrl,
      runDetailRoute,
      viewport,
      failures,
    );
    await assertRunHistoryState(
      page,
      baseUrl,
      runHistoryRoute,
      viewport,
      failures,
    );
  }
  await page.setViewportSize(mobileViewports[0]);
  await page.goto(`${baseUrl}${shellRoute}`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Open FidesLayer agent" }).click();
  await page
    .locator(".agent-assistant-page")
    .waitFor({ state: "visible", timeout: 60_000 });
  const mobileAgentNavigation = await page.evaluate(() => ({
    route: location.pathname,
    assistantVisible: Boolean(
      document.querySelector(".agent-assistant-page")?.getBoundingClientRect()
        .width,
    ),
    docScrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  console.log(JSON.stringify({ mobileAgentNavigation }));
  if (
    mobileAgentNavigation.route !== "/assistant" ||
    !mobileAgentNavigation.assistantVisible ||
    mobileAgentNavigation.docScrollWidth > mobileAgentNavigation.innerWidth + 1
  ) {
    failures.push({ mobileAgentNavigation });
  }
  for (const viewport of headerViewports) {
    await page.setViewportSize(viewport);
    await page.goto(`${baseUrl}${shellRoute}`, { waitUntil: "load" });
    await page
      .locator(".top-navbar")
      .waitFor({ state: "visible", timeout: 10_000 });
    await page.waitForTimeout(700);
    const headerMetrics = await collectHeaderMetrics(page);
    const navbarBounds = await page.locator(".top-navbar").boundingBox();
    if (navbarBounds) {
      await page.screenshot({
        clip: navbarBounds,
        path: join(screenshotDir, `navbar-${viewport.label}.png`),
      });
    }
    const expectedDisplay = viewport.width <= 760 ? "grid" : "flex";
    const controlsOverflow = headerMetrics.controls.some(
      ({ left, right }) => left < -1 || right > viewport.width + 1,
    );
    console.log(JSON.stringify({ viewport, headerMetrics }));
    if (
      headerMetrics.display !== expectedDisplay ||
      headerMetrics.docScrollWidth > viewport.width + 1 ||
      headerMetrics.bodyScrollWidth > viewport.width + 1 ||
      controlsOverflow
    ) {
      failures.push({ viewport, headerMetrics });
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}${shellRoute}`, { waitUntil: "load" });
  await page.locator(".user-facing-agent").waitFor({ state: "visible" });
  await page.waitForTimeout(700);
  const agentDesktopLocator = page.locator(".agent-sidebar");
  const agentDesktopBounds =
    (await agentDesktopLocator.count()) > 0
      ? await agentDesktopLocator.boundingBox()
      : null;
  await removeFloatingElementsOutsideLayout(page);
  if (agentDesktopBounds)
    await page.screenshot({
      path: agentDesktopScreenshot,
      clip: agentDesktopBounds,
    });
  await browser.close();
  if (failures.length > 0) {
    console.error(JSON.stringify({ failures }, null, 2));
    process.exitCode = 1;
  } else {
    console.log(`MOBILE_OVERFLOW_OK screenshots=${screenshotDir}`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  await stopServer();
  if (process.exitCode) console.error(logs.join(""));
  else if (process.env.KEEP_SCREENSHOTS !== "true")
    await rm(screenshotDir, { recursive: true, force: true });
  process.exit(process.exitCode ?? 0);
}

async function assertRunSetupSteps(page, baseUrl, route, viewport, failures) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: "load" });
  const steps = page.locator(".setup-stepper button");
  try {
    await steps.first().waitFor({ state: "visible", timeout: 60_000 });
  } catch {
    const alerts = await page.locator('[role="alert"]').allTextContents();
    const mainText = await page.locator("main").innerText();
    failures.push({
      runSetup: { viewport, error: "stepper missing", alerts, mainText },
    });
    return;
  }
  const stepCount = await steps.count();
  for (let index = 0; index < stepCount; index += 1) {
    await steps.nth(index).click();
    // Wait for the step to become active; the aria-current check below still reports a miss.
    await page
      .waitForFunction(
        (stepIndex) =>
          document
            .querySelectorAll(".setup-stepper button")
            [stepIndex]?.getAttribute("aria-current") === "step",
        index,
        { timeout: 10_000 },
      )
      .catch(() => {});
    await removeFloatingElementsOutsideLayout(page);
    const metrics = await collectMobileOverflowMetrics(page);
    const activeStep = await steps.nth(index).getAttribute("aria-current");
    console.log(JSON.stringify({ runSetup: { viewport, index, metrics } }));
    if (
      activeStep !== "step" ||
      metrics.docScrollWidth > metrics.innerWidth + 1 ||
      metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
      metrics.overflowing.length
    )
      failures.push({ runSetup: { viewport, index, metrics } });
  }
}

async function assertRunHistoryState(page, baseUrl, route, viewport, failures) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: "load" });
  const heading = page.getByRole("heading", { name: "Run history" });
  const pageTwo = page
    .locator('[aria-label="Run history pages"]')
    .locator("button, a")
    .filter({ hasText: "2" })
    .first();
  const attentionOnly = page.getByRole("checkbox", {
    name: "Show only Runs needing attention",
  });
  const clearFilters = page.getByRole("button", { name: "Clear filters" });
  try {
    await heading.waitFor({ state: "visible", timeout: 60_000 });
    await page.getByRole("button", { name: "Download CSV" }).waitFor({
      state: "visible",
      timeout: 60_000,
    });
    await pageTwo.click();
    await page.waitForURL((url) => url.searchParams.get("page") === "2", {
      timeout: 60_000,
    });
    const onPageTwo = new URL(page.url()).searchParams.get("page") === "2";
    await attentionOnly.click();
    await page.waitForURL((url) => url.searchParams.get("attention") === "1");
    const attentionFilterApplied =
      new URL(page.url()).searchParams.get("attention") === "1";
    const attentionNotice = page.getByText(
      "Showing Runs that need attention: blocked or failed.",
    );
    await attentionNotice.waitFor({ state: "visible", timeout: 60_000 });
    const attentionNoticeVisible = await attentionNotice.isVisible();
    await clearFilters.click();
    await page.waitForURL((url) => url.search === "", { timeout: 60_000 });
    await removeFloatingElementsOutsideLayout(page);
    const metrics = await collectMobileOverflowMetrics(page);
    const filtersReset = new URL(page.url()).search === "";
    const resultsText = await page
      .locator('[aria-live="polite"]')
      .allTextContents();
    console.log(
      JSON.stringify({
        runHistory: {
          viewport,
          metrics,
          onPageTwo,
          attentionFilterApplied,
          attentionNoticeVisible,
          filtersReset,
          resultsText,
        },
      }),
    );
    if (
      !onPageTwo ||
      !attentionFilterApplied ||
      !attentionNoticeVisible ||
      !filtersReset ||
      metrics.docScrollWidth > metrics.innerWidth + 1 ||
      metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
      metrics.overflowing.length
    ) {
      failures.push({
        runHistory: {
          viewport,
          metrics,
          onPageTwo,
          attentionFilterApplied,
          attentionNoticeVisible,
          filtersReset,
          resultsText,
        },
      });
    }
  } catch (error) {
    const alerts = await page.locator('[role="alert"]').allTextContents();
    const mainText = await page.locator("main").innerText();
    failures.push({
      runHistory: {
        viewport,
        error: error instanceof Error ? error.message : String(error),
        alerts,
        mainText,
      },
    });
  }
}

async function assertRunDetailState(page, baseUrl, route, viewport, failures) {
  await page.addInitScript(() => {
    window.confirm = () => false;
  });
  await page.goto(`${baseUrl}${route}`, { waitUntil: "load" });
  const detail = page.locator(".detail");
  const deleteRun = page.getByRole("button", { name: "Delete" });
  try {
    await detail.waitFor({ state: "visible", timeout: 60_000 });
    await deleteRun.waitFor({ state: "visible", timeout: 60_000 });
    await deleteRun.click();
    await removeFloatingElementsOutsideLayout(page);
    const metrics = await collectMobileOverflowMetrics(page);
    const evidenceLoaded =
      (await page.getByText(`Summary ${longToken}`).count()) > 0;
    console.log(
      JSON.stringify({ runDetail: { viewport, metrics, evidenceLoaded } }),
    );
    if (
      !evidenceLoaded ||
      metrics.docScrollWidth > metrics.innerWidth + 1 ||
      metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
      metrics.overflowing.length
    )
      failures.push({ runDetail: { viewport, metrics, evidenceLoaded } });
  } catch (error) {
    const alerts = await page.locator('[role="alert"]').allTextContents();
    const mainText = await page.locator("body").innerText();
    failures.push({
      runDetail: {
        viewport,
        error: error instanceof Error ? error.message : String(error),
        alerts,
        mainText,
        route: await page.evaluate(() => location.pathname),
      },
    });
  }
}

async function assertTokenAccessConfirmation(
  page,
  baseUrl,
  route,
  viewport,
  failures,
) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: "load" });
  const card = page.locator(".token-access-options");
  try {
    await card.waitFor({ state: "visible", timeout: 60_000 });
    await page.locator(".token-access-options + .use-in-run-link").click();
    await page
      .getByRole("alertdialog")
      .waitFor({ state: "visible", timeout: 60_000 });
    await removeFloatingElementsOutsideLayout(page);
    const metrics = await collectMobileOverflowMetrics(page);
    console.log(JSON.stringify({ tokenAccess: { viewport, metrics } }));
    if (
      metrics.docScrollWidth > metrics.innerWidth + 1 ||
      metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
      metrics.overflowing.length
    )
      failures.push({ tokenAccess: { viewport, metrics } });
  } catch {
    failures.push({
      tokenAccess: { viewport, error: "capability confirmation missing" },
    });
  }
}

async function assertWorkspaceReportStates(
  page,
  baseUrl,
  reportsRoute,
  reportRoute,
  viewport,
  failures,
) {
  await page.goto(`${baseUrl}${reportsRoute}`, { waitUntil: "load" });
  const reportList = page.locator(".report-registry-list");
  try {
    await reportList.waitFor({ state: "visible", timeout: 60_000 });
    await page.getByRole("button", { name: "Delete" }).click();
    const confirmation = page.getByRole("dialog", { name: "Delete" });
    await confirmation.waitFor({ state: "visible", timeout: 60_000 });
    const metrics = await collectMobileOverflowMetrics(page);
    console.log(JSON.stringify({ workspaceReports: { viewport, metrics } }));
    if (
      metrics.docScrollWidth > metrics.innerWidth + 1 ||
      metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
      metrics.overflowing.length
    )
      failures.push({ workspaceReports: { viewport, metrics } });
    await confirmation.getByRole("button", { name: "Cancel" }).click();
    await confirmation.waitFor({ state: "hidden", timeout: 60_000 });
  } catch {
    failures.push({
      workspaceReports: {
        viewport,
        error: "catalogue or delete confirmation missing",
      },
    });
  }

  await page.goto(`${baseUrl}${reportRoute}`, { waitUntil: "load" });
  const reportForm = page.locator(".workspace-report-form");
  try {
    await reportForm.waitFor({ state: "visible", timeout: 60_000 });
    const metrics = await collectMobileOverflowMetrics(page);
    const templateVisible = await page
      .locator(".workspace-report-template")
      .isVisible();
    console.log(
      JSON.stringify({
        workspaceReportEditor: { viewport, metrics, templateVisible },
      }),
    );
    if (
      !templateVisible ||
      metrics.docScrollWidth > metrics.innerWidth + 1 ||
      metrics.bodyScrollWidth > metrics.innerWidth + 1 ||
      metrics.overflowing.length
    )
      failures.push({
        workspaceReportEditor: { viewport, metrics, templateVisible },
      });
  } catch {
    failures.push({
      workspaceReportEditor: { viewport, error: "editor form missing" },
    });
  }
}

async function stopServer() {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const exited = new Promise((resolve) => server.once("exit", resolve));
  killServerGroup("SIGTERM");
  const forceKill = setTimeout(() => killServerGroup("SIGKILL"), 2_000);
  try {
    await exited;
  } finally {
    clearTimeout(forceKill);
  }
}

function killServerGroup(signal) {
  try {
    process.kill(-server.pid, signal);
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

async function waitForServer() {
  const deadline = Date.now() + navigationTimeoutMs;
  while (Date.now() < deadline) {
    if (server.exitCode !== null || server.signalCode !== null) {
      throw new Error(
        `Next dev server exited before binding port ${port}. Logs:\n${logs.join("")}`,
      );
    }
    const owners = listenerPids(port);
    if (owners.length > 0 && !owners.some(isOwnedByServer)) {
      throw new Error(
        `Port ${port} is held by a process this smoke did not start (pids ${owners.join(", ")}). Set SMOKE_PORT to a free port.`,
      );
    }
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(
    `Next dev server did not bind port ${port}. Logs:\n${logs.join("")}`,
  );
}

async function freePort() {
  const probe = net.createServer();
  await new Promise((resolve, reject) =>
    probe.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  const { port: chosen } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return chosen;
}

function listenerPids(listenPort) {
  try {
    return execFileSync("lsof", [
      "-nP",
      `-iTCP:${listenPort}`,
      "-sTCP:LISTEN",
      "-t",
    ])
      .toString()
      .split("\n")
      .filter(Boolean)
      .map(Number);
  } catch {
    return []; // lsof exits 1 when nothing listens
  }
}

// The dev server runs detached, so its descendants share its process group.
function isOwnedByServer(pid) {
  try {
    const group = execFileSync("ps", ["-o", "pgid=", "-p", String(pid)])
      .toString()
      .trim();
    return Number(group) === server.pid;
  } catch {
    return false; // the process exited before ps ran
  }
}
