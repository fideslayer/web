export async function removeFloatingElementsOutsideLayout(page) {
  await page.evaluate(() => {
    document.querySelectorAll("*").forEach((element) => {
      if (
        window.getComputedStyle(element).position === "fixed" &&
        !element.closest(".layout")
      )
        element.remove();
    });
  });
}

export async function collectMobileOverflowMetrics(page) {
  return page.evaluate(() => {
    const overflowing = Array.from(document.querySelectorAll("*"))
      .map((element) => {
        const style = window.getComputedStyle(element);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          Number(style.opacity) === 0
        )
          return null;
        const rect = element.getBoundingClientRect();
        let current = element.parentElement;
        let insideHorizontalScroll = false;
        while (current) {
          const overflowX = window.getComputedStyle(current).overflowX;
          if (overflowX === "auto" || overflowX === "scroll") {
            insideHorizontalScroll = true;
            break;
          }
          current = current.parentElement;
        }
        return {
          tag: element.tagName.toLowerCase(),
          className:
            typeof element.className === "string" ? element.className : "",
          text: (element.textContent || "").trim().slice(0, 96),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          insideHorizontalScroll,
        };
      })
      .filter(
        (item) =>
          item &&
          !item.insideHorizontalScroll &&
          (item.right > window.innerWidth + 1 || item.left < -1),
      )
      .slice(0, 8);
    return {
      route: location.pathname,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      docScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      agentSidebarBottom: Math.round(
        document.querySelector(".agent-sidebar")?.getBoundingClientRect()
          .bottom ?? 0,
      ),
      agentChatInputBottom: Math.round(
        document
          .querySelector(
            '.user-facing-agent-chat [data-testid="copilot-chat-input"]',
          )
          ?.getBoundingClientRect().bottom ?? 0,
      ),
      agentChatBottom: Math.round(
        document
          .querySelector(".user-facing-agent-chat")
          ?.getBoundingClientRect().bottom ?? 0,
      ),
      agentAddButtonVisible: Boolean(
        document
          .querySelector(
            '.user-facing-agent-chat [data-testid="copilot-add-menu-button"]',
          )
          ?.getBoundingClientRect().width,
      ),
      suggestedPromptCount: document.querySelectorAll(
        ".user-facing-agent-suggestion",
      ).length,
      mobileAgentLauncherVisible: Boolean(
        document
          .querySelector(".mobile-agent-launcher")
          ?.getBoundingClientRect().width,
      ),
      theme: document.documentElement.dataset.theme,
      overflowing,
    };
  });
}

export async function collectHeaderMetrics(page) {
  return page.evaluate(() => {
    const navbar = document.querySelector(".top-navbar");
    const style = navbar ? window.getComputedStyle(navbar) : null;
    const controls = Array.from(
      document.querySelectorAll(
        ".top-navbar a, .top-navbar button, .top-navbar input",
      ),
    ).map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        label:
          element.getAttribute("aria-label") ||
          element.textContent?.trim() ||
          element.tagName.toLowerCase(),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        top: Math.round(rect.top),
        bottom: Math.round(rect.bottom),
      };
    });
    return {
      display: style?.display ?? null,
      docScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      controls,
    };
  });
}
