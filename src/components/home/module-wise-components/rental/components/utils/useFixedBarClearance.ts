import { useEffect, useRef } from "react";

/**
 * Keeps the site footer clear of a bar fixed to the bottom of the screen: the
 * footer's bottom margin follows this variable. Attach the returned ref to the
 * bar; `active` is for a bar that isn't always rendered.
 */
export const useFixedBarClearance = (active = true) => {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = barRef.current;
    if (!active || !el) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(([entry]) => {
      const height =
        entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      root.style.setProperty("--store-cart-bar-height", `${height}px`);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.setProperty("--store-cart-bar-height", "0px");
    };
  }, [active]);
  return barRef;
};
