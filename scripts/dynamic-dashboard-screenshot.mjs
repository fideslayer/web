export async function verifyDynamicDashboard(page) {
  const dashboard = page.locator(".dynamic-dashboard-grid");
  if (page.viewportSize().width < 1280) {
    await page.locator(".dynamic-dashboard-stack").waitFor();
    return;
  }
  await dashboard.waitFor();
  const headings = dashboard.locator(".spg-plugin .settings-card h3");
  if ((await headings.count()) !== 6) {
    throw new Error("System dashboard must render all six readiness cards");
  }
  for (const heading of await headings.all()) {
    await heading.waitFor({ state: "visible" });
  }
  await page
    .getByRole("heading", { name: "Recommended next step", exact: true })
    .waitFor();
  if (await dashboard.getByRole("log").count()) {
    throw new Error(
      "Unused conversation stage must not be exposed to accessibility",
    );
  }
  const themeMapped = await dashboard.evaluate((element) => {
    const style = getComputedStyle(element);
    return (
      style.getPropertyValue("--spg-foreground").trim() ===
        style.getPropertyValue("--fl-color-text-default").trim() &&
      style.getPropertyValue("--spg-on-accent").trim() ===
        style.getPropertyValue("--fl-color-text-on-primary").trim()
    );
  });
  if (!themeMapped)
    throw new Error("System spatial theme must use host tokens");

  const scrollPositions = await dashboard.evaluate((element) => {
    const positions = [];
    for (
      let parent = element.parentElement;
      parent;
      parent = parent.parentElement
    ) {
      positions.push(parent.scrollTop);
    }
    return positions;
  });
  for (const title of ["Flows", "Reports"]) {
    const panel = dashboard.getByRole("region", { name: title, exact: true });
    await panel.getByRole("combobox").focus();
    await page.keyboard.press("Tab");
    const links = panel.getByRole("link");
    for (let index = 0; index < (await links.count()); index += 1) {
      await page.keyboard.press("Tab");
      const visibleFocus = await links.nth(index).evaluate((link) => {
        const body = link.closest(".dynamic-dashboard-panel");
        const bounds = link.getBoundingClientRect();
        const viewport = body.getBoundingClientRect();
        return (
          link === document.activeElement &&
          bounds.top >= viewport.top - 1 &&
          bounds.bottom <= viewport.bottom + 1
        );
      });
      if (!visibleFocus)
        throw new Error(`${title} keyboard action is clipped or unreachable`);
    }
    await panel.locator(".dynamic-dashboard-panel").evaluate((body) => {
      body.scrollTop = 0;
    });
  }
  const runContent = dashboard.getByRole("group", {
    name: "System Runs",
    exact: true,
  });
  await runContent.focus();
  const hasOverflow = await runContent.evaluate(
    (element) => element.scrollHeight > element.clientHeight,
  );
  if (!hasOverflow)
    throw new Error("Run fixture must exercise overflowing actual card text");
  await page.keyboard.press("End");
  await page.waitForFunction(() => document.activeElement?.scrollTop > 0);
  await page.keyboard.press("Home");
  await page.waitForFunction(() => document.activeElement?.scrollTop === 0);
  await dashboard.evaluate((element, positions) => {
    let index = 0;
    for (
      let parent = element.parentElement;
      parent;
      parent = parent.parentElement
    ) {
      parent.scrollTop = positions[index++];
    }
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  }, scrollPositions);
}
