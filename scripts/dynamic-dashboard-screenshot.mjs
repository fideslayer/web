export async function verifyDynamicDashboard(page) {
  const dashboard = page.locator(".dynamic-dashboard-grid");
  await dashboard.waitFor();
  await dashboard.locator(".user-facing-agent").waitFor();
  if ((await page.locator(".user-facing-agent").count()) !== 1)
    throw new Error("Dashboard must own exactly one agent mount");
  if (await dashboard.locator(".spg-plugin").count())
    throw new Error("Dashboard must start without widgets");
  if (
    await page
      .getByRole("combobox", { name: "Select a System", exact: true })
      .count()
  )
    throw new Error("Agent must not require a System selection");
  if (await dashboard.getByRole("log").count())
    throw new Error("Empty preset transcript must not expose a second log");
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
  if (await page.locator(".mobile-agent-launcher").count())
    throw new Error("Dashboard must not mount a second mobile launcher");
}
