#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import AxeBuilder from "@axe-core/playwright";

const scriptPath = fileURLToPath(import.meta.url);
const webRoot = resolve(dirname(scriptPath), "..");
const runA11y = process.argv.includes("--a11y");
const maxUnchangedScreenshotPixels = 50;

// `src/theme.ts` defaults to the dark theme and only switches to light when the
// user asks for it, so the dark theme is what most users actually see. Screenshot
// baselines stay on the single light theme; the accessibility audit covers both.
const auditedColorSchemes = runA11y ? ["dark", "light"] : ["light"];

const routes = [
  {
    path: "/oauth/mcp/authorize?client_id=storybook-client&redirect_uri=http%3A%2F%2Flocalhost%3A6274%2Foauth%2Fcallback&response_type=code&scope=openid%20fideslayer%3Aread%20fideslayer%3Awrite&state=storybook-state&code_challenge=storybook-challenge&code_challenge_method=S256",
    output: "src/auth/screenshots/mcp-permission-page.png",
  },
  { path: "/", output: "src/app/screenshots/home.png" },
  {
    path: "/development",
    output: "src/app/[workspaceName]/screenshots/home.png",
  },

  {
    path: "/workspaces/development/systems/demo-system/flow/new",
    output:
      "src/app/workspaces/[workspaceId]/systems/[systemId]/flow/new/screenshots/default.png",
  },
  {
    path: "/development/systems/new",
    output: "src/app/[workspaceName]/systems/new/screenshots/default.png",
  },
  {
    path: "/development/systems/new/done?systemId=demo-system",
    output: "src/app/[workspaceName]/systems/new/done/screenshots/default.png",
  },
  {
    path: "/development/systems/new/done?systemId=demo-system&alreadyExisted=true",
    output:
      "src/app/[workspaceName]/systems/new/done/screenshots/already-exists.png",
  },
  {
    path: "/development/flows/flow-demo?returnTo=%2Fworkspace%2Fdevelopment%2Fsystems%2Fdemo-system%2Fflows%3Fquery%3Dcheckout",
    output: "src/app/flows/[flowId]/screenshots/workspace-scoped.png",
  },
  {
    path: "/systems/demo-system",
    output: "src/app/systems/[systemId]/screenshots/default.png",
  },
  {
    path: "/systems/demo-system",
    output: "src/app/systems/[systemId]/screenshots/run-status-summary.png",
    scrollToHeading: "Runs",
  },
  {
    path: "/development/reports",
    output: "src/app/reports/screenshots/workspace-scoped.png",
  },
  {
    path: "/development/reports/report-checkout?returnTo=%2Fworkspace%2Fdevelopment%2Fsystems%2Fdemo-system%2Freports%3Fquery%3Dcheckout",
    output: "src/app/reports/[reportId]/screenshots/system-return.png",
  },
  {
    path: "/runs/run-demo",
    output: "src/app/runs/[runId]/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/runs/run-demo",
    output: "src/app/runs/[runId]/screenshots/system-scoped.png",
  },
  { path: "/settings", output: "src/app/settings/screenshots/default.png" },
  {
    path: "/user-settings",
    output: "src/app/user-settings/screenshots/default.png",
  },
  {
    path: "/user-settings/token-access",
    output: "src/app/user-settings/token-access/screenshots/default.png",
  },
  {
    path: "/auth0%7Cowner/workspace/new",
    output: "src/app/[userId]/workspace/new/screenshots/default.png",
  },
  {
    path: "/systems/demo-system/environments",
    output: "src/app/environments/screenshots/default.png",
  },
  {
    path: "/systems/demo-system/settings",
    output: "src/app/systems/[systemId]/settings/screenshots/default.png",
  },
  {
    path: "/systems/demo-system/flows",
    output: "src/app/systems/[systemId]/flows/screenshots/default.png",
  },
  {
    path: "/systems/empty-system/flows",
    output: "src/app/systems/[systemId]/flows/screenshots/empty.png",
  },
  {
    path: "/systems/demo-system/reports",
    output: "src/app/systems/[systemId]/reports/screenshots/default.png",
  },
  {
    path: "/systems/demo-system/runs",
    output: "src/app/systems/[systemId]/runs/screenshots/default.png",
  },
  {
    path: "/systems/empty-system/runs",
    output: "src/app/systems/[systemId]/runs/screenshots/empty.png",
  },
  {
    path: "/systems/demo-system/runs/history",
    output: "src/app/systems/[systemId]/runs/history/screenshots/default.png",
  },
  {
    path: "/systems/demo-system/runs/history?attention=1",
    output: "src/app/systems/[systemId]/runs/history/screenshots/attention.png",
  },
  {
    path: "/workspace/development/systems/empty-system/runs/history",
    output: "src/app/systems/[systemId]/runs/history/screenshots/empty.png",
  },
  {
    path: "/release-review",
    output: "src/app/release-review/screenshots/default.png",
  },
  { path: "/assistant", output: "src/app/assistant/screenshots/default.png" },
];

const fixtures = {
  flows: [
    {
      id: "flow-demo",
      system_id: "demo-system",
      report_ids: ["report-demo"],
      name: "Checkout smoke flow",
      instructions: "Verify the checkout experience is ready for release.",
      site_url: "https://example.test",
      goal: "Verify the checkout experience is ready for release.",
      auth_hint: "Use the demo account.",
      success_hint: "The confirmation page is visible.",
      environments: {
        staging: {
          initial_prompt:
            "Open the checkout page and complete a test purchase.",
          site_url: "https://staging.example.test",
          system_name: "demo-system",
        },
      },
      created_at: "2026-01-01T10:00:00Z",
    },
  ],
  runs: [
    {
      id: "run-demo",
      flow_id: "flow-demo",
      status: "done",
      confidence: 0.92,
      agent_result: 0.92,
      agent_summary: "Checkout completed successfully.",
      report: "The checkout flow passed and the confirmation page was visible.",
      report_answers: null,
      blocked_bucket: null,
      review_decision: "pass",
      review_note: "Ready for release.",
      created_at: "2026-01-01T10:05:00Z",
      finished_at: "2026-01-01T10:06:00Z",
      reviewed_at: "2026-01-01T10:07:00Z",
      archived_at: null,
      environment_key: "staging",
    },
    ...Array.from({ length: 10 }, (_, index) => ({
      id: `run-history-${index + 1}`,
      flow_id: "flow-demo",
      status: index === 8 ? "failed" : index === 9 ? "running" : "done",
      confidence: 0.92,
      agent_result: 0.92,
      agent_summary: "Checkout completed successfully.",
      report: "The checkout flow passed and the confirmation page was visible.",
      report_answers: null,
      blocked_bucket: null,
      review_decision: "pass",
      review_note: "Ready for release.",
      created_at: `2026-01-${String(index + 2).padStart(2, "0")}T10:05:00Z`,
      finished_at: `2026-01-${String(index + 2).padStart(2, "0")}T10:06:00Z`,
      reviewed_at: `2026-01-${String(index + 2).padStart(2, "0")}T10:07:00Z`,
      archived_at: null,
      environment_key: "staging",
    })),
  ],
  validations: [
    {
      id: "validation-demo",
      change_context: { summary: "Checkout release candidate" },
      environment_key: "staging",
      flow_ids: ["flow-demo"],
      run_ids: ["run-demo"],
      status: "ready",
      synthesis: {
        summary: "The release candidate is ready.",
        run_report_count: 1,
        flow_count: 1,
        conclusions: ["Checkout passed."],
        blockers: [],
        gaps: [],
        open_questions: [],
      },
      created_at: "2026-01-01T10:05:00Z",
      updated_at: "2026-01-01T10:07:00Z",
    },
  ],
  workspaceReports: [
    {
      id: "report-checkout",
      workspace_id: "development",
      name: "Checkout validation",
      description: "Collect evidence for the payment confirmation journey.",
      template: { checkout: { question: "Did checkout complete?" } },
      created_at: "2026-01-01T10:00:00Z",
      updated_at: "2026-01-01T10:00:00Z",
    },
    {
      id: "report-accessibility",
      workspace_id: "development",
      name: "Accessibility review",
      description: "Review keyboard and screen-reader evidence.",
      template: {
        accessibility: { question: "Are critical flows accessible?" },
      },
      created_at: "2026-01-01T10:00:00Z",
      updated_at: "2026-01-01T10:00:00Z",
    },
  ],
  reportVersions: [
    {
      created_at: "2026-01-04T10:00:00Z",
      data: {},
      entity_id: "report-demo",
      entity_type: "report",
      id: "report-demo-version-3",
      version: 3,
    },
    {
      created_at: "2026-01-03T10:00:00Z",
      data: {},
      entity_id: "report-checkout",
      entity_type: "report",
      id: "report-checkout-version-2",
      version: 2,
    },
    {
      created_at: "2026-01-02T10:00:00Z",
      data: {},
      entity_id: "report-checkout",
      entity_type: "report",
      id: "report-checkout-version-1",
      version: 1,
    },
  ],
  reports: [
    {
      id: "report-demo",
      system_id: "demo-system",
      name: "Checkout release report",
      description: "Summarize checkout validation evidence.",
      template: { checkout: { question: "Did checkout complete?" } },
      created_at: "2026-01-01T10:00:00Z",
      updated_at: "2026-01-01T10:00:00Z",
    },
  ],
  workspaces: [{ id: "development", name: "Development" }],
  workspaceMemberships: [
    { user_id: "auth0|owner", role: "owner" },
    { user_id: "auth0|member", role: "member" },
  ],
  systems: [
    {
      id: "demo-system",
      name: "Demo Storefront",
      workspace_id: "development",
    },
  ],
  environmentSettings: {
    environments: {
      staging: {
        prompt: "Open the checkout page and complete a test purchase.",
        system_id: "demo-system",
      },
    },
  },
  tokenAttributeProfile: {
    requested_capabilities: ["read"],
    effective_capabilities: ["read"],
    can_request_write: true,
    updated_at: "2026-01-01T10:00:00Z",
  },
};

async function startMockServer() {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const path = url.pathname.replace("/api/v1", "");
    let body = {};
    if (
      url.pathname.endsWith("/info") &&
      url.pathname.includes("/api/copilotkit")
    )
      body = {
        agents: {
          default: { description: "Screenshot agent", capabilities: {} },
        },
        version: "screenshots",
        mode: "sse",
      };
    else if (path === "/flows") body = fixtures.flows;
    else if (path === "/reports") body = fixtures.reports;
    else if (path === "/runs") body = fixtures.runs;
    else if (path === "/workspaces") body = fixtures.workspaces;
    else if (path.match(/^\/workspaces\/[^/]+\/memberships$/))
      body = fixtures.workspaceMemberships;
    else if (path.match(/^\/reports\/[^/]+\/versions$/))
      body = fixtures.reportVersions.filter(
        (version) => version.entity_id === path.split("/")[2],
      );
    else if (path.match(/^\/workspaces\/[^/]+\/reports\/[^/]+$/))
      body =
        fixtures.workspaceReports.find(
          (report) => report.id === path.split("/").at(-1),
        ) ?? {};
    else if (path.match(/^\/workspaces\/[^/]+\/reports$/))
      body = fixtures.workspaceReports;
    else if (path === "/validations") body = fixtures.validations;
    else if (path === "/systems") body = fixtures.systems;
    else if (path === "/settings/environments")
      body = fixtures.environmentSettings;
    else if (path === "/token-attribute-profile")
      body = fixtures.tokenAttributeProfile;
    else if (path.match(/^\/systems\/[^/]+\/members$/)) body = [];
    else if (path === "/runs/run-demo/evidence") body = evidenceFixture();
    else if (url.pathname.startsWith("/api/copilotkit"))
      body = { threadId: "screenshots" };
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  });
  await new Promise((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", rejectListen);
      resolveListen();
    });
  });
  const address = server.address();
  if (address === null || typeof address === "string")
    throw new Error("Mock server did not expose a port");
  return { server, port: address.port };
}

function evidenceFixture() {
  return {
    run: fixtures.runs[0],
    logs: [],
    artifacts: [],
    artifact_summary: [],
    artifact_manifest: [],
    artifact_status: "ready",
    run_timeline: [],
    run_progress: [],
    trace: {
      trace_status: "unavailable",
      trace_status_reason: null,
      remote_trace_export_status: "unavailable",
      remote_trace_export_status_reason: null,
      trace_correlation_status: "degraded",
      trace_correlation_status_reason: null,
      trace_id: null,
      traceparent: null,
      harness_job_id: null,
    },
    comparison: {
      verdict: "unchanged",
      current_run_id: "run-demo",
      baseline_run_id: null,
      comparison_key: {
        flow_id: "flow-demo",
        flow_version: "current",
        environment_key: "staging",
      },
      baseline_selection: {
        strategy: "none",
        selected_completed_at: null,
        reason: null,
      },
      baseline_run: null,
      current_run: {
        run_id: "run-demo",
        status: "done",
        agent_result: 0.92,
        environment_key: "staging",
        completed_at: "2026-01-01T10:06:00Z",
      },
      meaningful_changes: [],
      evidence_links: [],
      recommended_action: "no_action",
      comparison_status: "complete",
      reason: null,
    },
    parallelism: {
      agent_policy: {
        requested_agent_count: 1,
        effective_agent_count: 1,
        roles: [],
        parallelism_status: "single_agent",
        degraded_reason: null,
      },
      agent_outcomes: [],
      merge_notes: [],
      parallelism_status: "single_agent",
    },
    parent_review: {
      verdict: "pass",
      recommended_action: "no_action",
      summary: "Ready for release.",
      agent_outcomes: [],
      merge_notes: [],
    },
    adapter_status: {
      adapter_status: "not_applicable",
      namespace: null,
      job_name: null,
      job_status: "not_applicable",
      pod_status_summary: null,
      artifact_status: "not_applicable",
      last_transition_at: null,
      reason: null,
      message: null,
      diagnostic_refs: [],
    },
    langsmith: null,
    manager: { current: null, last_result: null },
  };
}

function startVite(vitePort, apiPort, runtimePort) {
  const child = spawn(
    "pnpm",
    ["exec", "vite", "--host", "127.0.0.1", "--port", String(vitePort)],
    {
      cwd: webRoot,
      detached: process.platform !== "win32",
      env: {
        ...process.env,
        VITE_DEV_AUTH_BYPASS: "true",
        VITE_SCREENSHOT_MODE: "true",
        VITE_AUTH0_DOMAIN: "screenshots.example.test",
        VITE_AUTH0_CLIENT_ID: "screenshots-client",
        VITE_AUTH0_AUDIENCE: "screenshots-audience",
        VITE_AGENT_RUNTIME_ORIGIN: `http://127.0.0.1:${runtimePort}`,
        VITE_API_ORIGIN: `http://127.0.0.1:${apiPort}`,
      },
      stdio: "inherit",
    },
  );
  return child;
}

async function getFreePort() {
  const probe = createServer();
  await new Promise((resolveListen, rejectListen) => {
    probe.once("error", rejectListen);
    probe.listen(0, "127.0.0.1", resolveListen);
  });
  const address = probe.address();
  await new Promise((resolveClose) => probe.close(resolveClose));
  if (address === null || typeof address === "string")
    throw new Error("Could not allocate a test port");
  return address.port;
}

async function waitForServer(baseUrl) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      // Vite is still starting.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  }
  throw new Error("Vite did not become ready on port 5173");
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform !== "win32" && child.pid) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      child.kill("SIGTERM");
    }
  } else {
    child.kill("SIGTERM");
  }
  await new Promise((resolveExit) => {
    const timeout = setTimeout(resolveExit, 5_000);
    child.once("exit", () => {
      clearTimeout(timeout);
      resolveExit();
    });
  });
}

async function closeServer(server) {
  if (!server?.listening) return;
  await new Promise((resolveClose) => server.close(resolveClose));
}

function isMeaningfullyDifferent(outputPath, capture) {
  if (!existsSync(outputPath)) return true;
  const expected = PNG.sync.read(readFileSync(outputPath));
  const actual = PNG.sync.read(capture);
  if (expected.width !== actual.width || expected.height !== actual.height)
    return true;
  const changedPixels = pixelmatch(
    expected.data,
    actual.data,
    null,
    expected.width,
    expected.height,
    { threshold: 0.1 },
  );
  return changedPixels > maxUnchangedScreenshotPixels;
}

async function waitForVisualStability(page, outputPath, options) {
  let previousCapture;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const capture = await page.screenshot({
      ...options,
      animations: "disabled",
      caret: "hide",
    });
    if (previousCapture?.equals(capture)) {
      if (isMeaningfullyDifferent(outputPath, capture)) {
        writeFileSync(outputPath, capture);
      }
      return;
    }
    previousCapture = capture;
    await page.evaluate(
      () =>
        new Promise((resolveFrame) =>
          requestAnimationFrame(() => requestAnimationFrame(resolveFrame)),
        ),
    );
  }
  throw new Error(
    `Screenshot did not stabilize: ${relative(webRoot, outputPath)}`,
  );
}

async function main() {
  const api = await startMockServer();
  const runtime = await startMockServer();
  const vitePort = await getFreePort();
  const baseUrl = `http://127.0.0.1:${vitePort}`;
  const server = startVite(vitePort, api.port, runtime.port);
  let browser;
  try {
    await waitForServer(baseUrl);
    browser = await chromium.launch({
      args: ["--disable-gpu", "--force-color-profile=srgb"],
      timeout: 30_000,
    });
    for (const colorScheme of auditedColorSchemes) {
      const context = await browser.newContext({
        colorScheme,
        deviceScaleFactor: 1,
        locale: "en-US",
        reducedMotion: "reduce",
        timezoneId: "UTC",
        viewport: { width: 1440, height: 1000 },
      });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date("2026-01-01T10:00:00.000Z"));
      await page.addInitScript(() => {
        localStorage.setItem(
          "fideslayer.user.systems",
          JSON.stringify([{ id: "demo-system", name: "demo-system" }]),
        );
        localStorage.setItem(
          "fideslayer.environment.prompts",
          JSON.stringify({
            staging: {
              initial_prompt:
                "Open the checkout page and complete a test purchase.",
              site_url: "https://staging.example.test",
              system_name: "demo-system",
            },
          }),
        );
      });
      // The Vite proxy forwards to the deterministic local mock servers above.

      for (const route of routes) {
        const outputPath = join(webRoot, route.output);
        if (!runA11y) {
          mkdirSync(dirname(outputPath), { recursive: true });
          console.log(`capturing ${route.path} -> ${route.output}`);
        }
        await page.goto(`${baseUrl}${route.path}`, {
          waitUntil: "networkidle",
          timeout: 60_000,
        });
        await page.evaluate(async () => document.fonts.ready);
        await page.addStyleTag({
          content:
            "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
        });
        await page.addStyleTag({
          content: "cpk-web-inspector { display: none !important; }",
        });
        // Let initial React effects and their mocked API reads settle before capture.
        await page.waitForTimeout(1_500);
        const bodyText = await page.locator("body").innerText();
        if (
          bodyText.includes("Failed to fetch") ||
          bodyText.includes("Cannot read properties")
        ) {
          throw new Error(
            `route ${route.path} rendered an error: ${bodyText.slice(0, 300)}`,
          );
        }
        if (runA11y) {
          const accessibilityResults = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          if (accessibilityResults.violations.length > 0) {
            throw new Error(
              `${route.path} (${colorScheme} theme) has WCAG violations:\n${JSON.stringify(accessibilityResults.violations, null, 2)}`,
            );
          }
        }
        if (runA11y) {
          const activeControls = [];
          await page.evaluate(() => document.activeElement?.blur());
          for (let index = 0; index < 16; index += 1) {
            await page.keyboard.press("Tab");
            const control = await page.evaluate(() => {
              const element = document.activeElement;
              if (
                !(element instanceof HTMLElement) ||
                element === document.body
              )
                return null;
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              const focusSurface = element.matches(
                ".mantine-SegmentedControl-input",
              )
                ? element.parentElement?.getBoundingClientRect()
                : rect;
              const visuallyRepresented =
                focusSurface &&
                focusSurface.width > 0 &&
                focusSurface.height > 0;
              return {
                visible:
                  (rect.width > 0 &&
                    rect.height > 0 &&
                    style.visibility !== "hidden" &&
                    style.display !== "none") ||
                  Boolean(visuallyRepresented),
                inViewport: rect.bottom >= 0 && rect.top <= window.innerHeight,
                tag: element.tagName,
                className: element.className,
                label:
                  element.getAttribute("aria-label") ??
                  element.textContent?.trim().slice(0, 80),
                rect: {
                  top: rect.top,
                  bottom: rect.bottom,
                  width: rect.width,
                  height: rect.height,
                },
              };
            });
            if (control) {
              if (!control.visible || !control.inViewport) {
                throw new Error(
                  `${route.path} (${colorScheme} theme) moved keyboard focus to a non-visible control: ${JSON.stringify(control)}`,
                );
              }
              activeControls.push(control);
            }
          }
          if (activeControls.length === 0)
            throw new Error(
              `${route.path} (${colorScheme} theme) has no keyboard-focusable controls`,
            );
        }
        if (!runA11y) {
          if (route.scrollToHeading) {
            await page
              .getByRole("heading", { name: route.scrollToHeading })
              .scrollIntoViewIfNeeded();
          }
          await waitForVisualStability(page, outputPath, { fullPage: true });
          const header = readFileSync(outputPath)
            .subarray(0, 8)
            .toString("hex");
          if (header !== "89504e470d0a1a0a")
            throw new Error(`${route.output} is not a PNG`);
        }
      }
      await context.close();
    }
  } finally {
    try {
      await browser?.close();
    } catch {
      /* cleanup must continue after browser teardown errors */
    }
    await stopProcess(server);
    await closeServer(api.server);
    await closeServer(runtime.server);
  }
  console.log(
    runA11y
      ? `validated ${routes.length} routes with axe in the ${auditedColorSchemes.join(" and ")} themes`
      : `generated ${routes.length} route screenshots`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
