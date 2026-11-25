import type { StageRenderContext } from "spatial-plugin-grid";
import { createDashboardScrollIntent } from "./create-dashboard-scroll-intent";

// Intercept downward gestures only; never prevent native scrolling or upward expansion.
export function bindDashboardAgentScroll(
  stage: HTMLElement,
  state: () => StageRenderContext,
) {
  const intent = createDashboardScrollIntent(stage, state);
  const { clear, downward, scroll, scrollEnd, invalidate } = intent;
  let touchY: number | undefined;
  const wheel = (event: WheelEvent) => {
    if (event.ctrlKey || !event.deltaY) {
      clear();
      return;
    }
    if (event.deltaY > 0) downward(event);
    else clear();
  };
  const touchStart = (event: TouchEvent) => {
    clear();
    touchY = event.touches.item(0)?.clientY;
    if (event.touches.length !== 1) {
      touchY = undefined;
      event.stopPropagation();
    }
  };
  const touchMove = (event: TouchEvent) => {
    if (event.touches.length !== 1) {
      clear();
      touchY = undefined;
      event.stopPropagation();
      return;
    }
    const y = event.touches.item(0)?.clientY;
    if (y === undefined || touchY === undefined) return;
    if (Math.abs(y - touchY) <= 12) return;
    if (y < touchY) downward(event);
    else clear();
    touchY = y;
  };
  const key = (event: KeyboardEvent) => {
    clear();
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !(event.target instanceof Element) ||
      event.target.closest(
        'input, textarea, button, a, select, [contenteditable="true"]',
      )
    )
      return;
    if (
      ["ArrowDown", "PageDown", "End"].includes(event.key) ||
      (event.key === " " && !event.shiftKey)
    )
      downward(event);
  };
  const resize = new ResizeObserver(invalidate);
  resize.observe(stage);
  stage.addEventListener("wheel", wheel, { passive: true });
  stage.addEventListener("touchstart", touchStart, { passive: true });
  stage.addEventListener("touchmove", touchMove, { passive: true });
  stage.addEventListener("touchcancel", clear);
  stage.addEventListener("keydown", key);
  stage.addEventListener("scroll", scroll, true);
  stage.addEventListener("scrollend", scrollEnd, true);
  stage.addEventListener("click", clear);
  return () => {
    intent.dispose();
    resize.disconnect();
    stage.removeEventListener("wheel", wheel);
    stage.removeEventListener("touchstart", touchStart);
    stage.removeEventListener("touchmove", touchMove);
    stage.removeEventListener("touchcancel", clear);
    stage.removeEventListener("keydown", key);
    stage.removeEventListener("scroll", scroll, true);
    stage.removeEventListener("scrollend", scrollEnd, true);
    stage.removeEventListener("click", clear);
  };
}
