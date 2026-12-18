import type { StageRenderContext } from "spatial-plugin-grid";
import { createDashboardBottomAnchor } from "./create-dashboard-bottom-anchor";

function transcriptViewport(stage: HTMLElement) {
  let node = stage.querySelector<HTMLElement>(
    '[data-testid="copilot-scroll-content"]',
  );
  let viewport: HTMLElement | null = null;
  while (node && node !== stage && !node.classList.contains("copilotKitChat")) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) viewport = node;
    node = node.parentElement;
  }
  return viewport;
}

const atBottom = (node: HTMLElement) =>
  node.scrollHeight - node.clientHeight - node.scrollTop <= 1;

/** Replace only downward legacy gestures; keep native scrolling and upward expansion. */
export function createDashboardScrollIntent(
  stage: HTMLElement,
  state: () => StageRenderContext,
) {
  const anchor = createDashboardBottomAnchor(stage, state);
  let pending: {
    node: HTMLElement;
    top: number;
    height: number;
    content: number;
  } | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clear = () => {
    pending = null;
    clearTimeout(timer);
  };
  const refresh = () => {
    clearTimeout(timer);
    timer = setTimeout(clear, 240);
  };
  const mutation = new MutationObserver(clear);
  const downward = (event: Event) => {
    // The hidden legacy log is always at bottom. Never let it decide collapse.
    event.stopPropagation();
    clear();
    const node = transcriptViewport(stage);
    if (
      state().locked ||
      !state().expanded ||
      !node ||
      !(event.target instanceof Node) ||
      !node.contains(event.target)
    )
      return;
    if (atBottom(node)) {
      anchor.collapse(node);
      return;
    }
    const content = stage.querySelector(
      '[data-testid="copilot-scroll-content"]',
    );
    mutation.disconnect();
    if (content)
      mutation.observe(content, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    pending = {
      node,
      top: node.scrollTop,
      height: node.clientHeight,
      content: node.scrollHeight,
    };
    refresh();
  };
  const scroll = (event: Event) => {
    if (!pending || event.target !== pending.node) return;
    const { node, top, height, content } = pending;
    if (
      state().locked ||
      !state().expanded ||
      node.clientHeight !== height ||
      node.scrollHeight !== content ||
      node.scrollTop < top
    ) {
      clear();
      return;
    }
    if (node.scrollTop <= top) return;
    pending.top = node.scrollTop;
    if (atBottom(node)) {
      clear();
      anchor.collapse(node);
    } else refresh();
  };
  // scrollend can fire before the final scroll event of the same gesture. At bottom it
  // settles the gesture; anywhere else it drops it.
  const scrollEnd = (event: Event) => {
    if (pending && event.target === pending.node && atBottom(pending.node))
      scroll(event);
    else clear();
  };
  return {
    clear: () => {
      clear();
      anchor.clear();
    },
    invalidate: clear,
    downward,
    scroll,
    scrollEnd,
    dispose: () => {
      clear();
      anchor.clear();
      mutation.disconnect();
    },
  };
}
