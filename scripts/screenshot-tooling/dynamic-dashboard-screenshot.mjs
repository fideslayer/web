import { readFileSync } from "node:fs";

// The agent checks only apply while the agent is on (src/agent/agentRuntime.ts).
const agentEnabled = /userFacingAgentEnabled\s*=\s*true/.test(
  readFileSync(
    new URL("../../src/agent/agentRuntime.ts", import.meta.url),
    "utf8",
  ),
);

export async function verifyDynamicDashboard(page, clockFixture = false) {
  const dashboard = page.locator(".dynamic-dashboard-grid");
  await dashboard.waitFor();
  if (agentEnabled) await dashboard.locator(".user-facing-agent").waitFor();
  const agentMounts = agentEnabled ? 1 : 0;
  if ((await page.locator(".user-facing-agent").count()) !== agentMounts)
    throw new Error(`Dashboard must own exactly ${agentMounts} agent mounts`);
  const expected = clockFixture ? 1 : 0;
  if ((await dashboard.locator(".spg-plugin").count()) !== expected)
    throw new Error("Dashboard must render only its declared fixture blocks");
  if (clockFixture) {
    await dashboard.locator("time").waitFor();
    const time = await dashboard.locator("time").boundingBox();
    if (!time || time.x < 0 || time.x + time.width > page.viewportSize().width)
      throw new Error("Clock fixture must be visible in the captured viewport");
  }
  if (
    await page
      .getByRole("combobox", { name: "Select a System", exact: true })
      .count()
  )
    throw new Error("Agent must not require a System selection");
  if (await dashboard.getByRole("log").count())
    throw new Error("Empty preset transcript must not expose a second log");
  if (page.viewportSize().width < 768) {
    const stage = await dashboard.locator(".spg-stage").boundingBox();
    if (
      !stage ||
      stage.x < 0 ||
      stage.x + stage.width > page.viewportSize().width ||
      stage.y < 0 ||
      stage.y + stage.height > page.viewportSize().height
    )
      throw new Error(
        "Mobile assistant must fit completely inside the viewport",
      );
  }
  if (agentEnabled) {
    await dashboard
      .getByRole("button", { name: "New thread", exact: true })
      .waitFor();
    const send = dashboard.getByRole("button", {
      name: "Send message",
      exact: true,
    });
    await send.waitFor();
    const visibleComposer = await send.evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      const stage = button.closest(".spg-stage").getBoundingClientRect();
      return (
        bounds.top >= stage.top &&
        bounds.bottom <= stage.bottom &&
        bounds.right <= stage.right
      );
    });
    if (!visibleComposer) throw new Error("Agent composer is clipped");
  }
  if (await page.locator(".mobile-agent-launcher").count())
    throw new Error("Dashboard must not mount a second mobile launcher");
}
