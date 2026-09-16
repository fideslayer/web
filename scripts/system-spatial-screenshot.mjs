export async function verifySystemSpatialDashboard(page) {
  const dashboard = page.locator(".system-spatial-dashboard");
  if (page.viewportSize().width < 1280) {
    await page.locator(".system-spatial-stack").waitFor();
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
  await dashboard
    .getByRole("heading", { name: "Recommended next step", exact: true })
    .waitFor();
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
    const links = panel.getByRole("link");
    for (let index = 0; index < (await links.count()); index += 1) {
      await page.keyboard.press("Tab");
      const visibleFocus = await links.nth(index).evaluate((link) => {
        const body = link.closest(".spg-plugin-body");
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
    await panel.locator(".spg-plugin-body").evaluate((body) => {
      body.scrollTop = 0;
    });
  }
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
