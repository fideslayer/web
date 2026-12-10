import type { StageRenderContext } from "spatial-plugin-grid";

/** Own bottom alignment only for the geometry change caused by auto-collapse. */
export function createDashboardBottomAnchor(
  stage: HTMLElement,
  state: () => StageRenderContext,
) {
  let target: HTMLElement | null = null;
  let generation = 0;
  const clear = () => {
    generation += 1;
    target = null;
    observer.disconnect();
  };
  const observer = new ResizeObserver(() => {
    if (!target) return;
    if (state().locked) {
      clear();
      return;
    }
    if (state().expanded) return;
    target.scrollTo({ top: target.scrollHeight, behavior: "instant" });
    const animations = stage.closest(".spg-stage")?.getAnimations() ?? [];
    const current = generation;
    // The host can snap grid rows or animate height. Release only after its
    // actual geometry has committed, not after a guessed transition duration.
    void Promise.allSettled(
      animations.map((animation) => animation.finished),
    ).then(() => {
      // `finished` resolves before the frame that commits the final height is laid
      // out. Two frames later that last resize has been observed and re-anchored.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (generation === current) clear();
        });
      });
    });
  });
  return {
    clear,
    collapse: (node: HTMLElement) => {
      clear();
      target = node;
      observer.observe(node);
      state().setExpanded(false);
    },
  };
}
