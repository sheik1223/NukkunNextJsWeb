import { useLayoutEffect, useState } from "react";

// Measures real remaining viewport height below the element instead of
// guessing a fixed calc(100vh - Npx) offset - the page header/stat-cards
// above a panel like chat isn't a constant across screens (zoom, browser
// chrome, smaller laptop viewports), so a guessed subtraction either leaves
// a gap or clips content depending on the screen.
export const useAvailableHeight = (ref, { bottomGap = 24, minHeight = 420 } = {}) => {
  const [height, setHeight] = useState(minHeight);

  useLayoutEffect(() => {
    if (typeof window === "undefined" || !ref.current) return;

    const measure = () => {
      const top = ref.current?.getBoundingClientRect().top ?? 0;
      const next = window.innerHeight - top - bottomGap;
      setHeight(Math.max(next, minHeight));
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ref, bottomGap, minHeight]);

  return height;
};
