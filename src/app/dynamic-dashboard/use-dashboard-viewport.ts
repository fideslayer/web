import { useEffect, useRef } from "react";

export function useDashboardViewport() {
  const viewport = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return undefined;
    const mobile = globalThis.matchMedia("(max-width: 48rem)");
    let wasMobile = mobile.matches;
    let width = element.clientWidth;
    let center = (element.scrollWidth - width) / 2;
    let centered = true;
    element.scrollLeft = center;
    const onScroll = () => {
      // Ignore browser scroll clamping caused by a layout change. The resize
      // observer must decide from the user's position in the previous layout.
      if (
        width === element.clientWidth &&
        center === (element.scrollWidth - element.clientWidth) / 2
      )
        centered = Math.abs(element.scrollLeft - center) <= 1;
    };
    const observer = new ResizeObserver(() => {
      const enteringMobile = mobile.matches && !wasMobile;
      width = element.clientWidth;
      center = (element.scrollWidth - width) / 2;
      if (enteringMobile || centered) {
        element.scrollLeft = center;
        centered = true;
      }
      wasMobile = mobile.matches;
    });
    element.addEventListener("scroll", onScroll);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", onScroll);
    };
  }, []);
  return viewport;
}
