import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "@mui/material/styles";

const DRAG_THRESHOLD = 5;
const MOBILE_BREAKPOINT = 1180;

const useScrollableTabs = (itemsLength = 0) => {
  const theme = useTheme();

  const mobileTabsRef = useRef(null);
  const desktopTabsRef = useRef(null);

  const [tabAtStart, setTabAtStart] = useState(true);
  const [tabAtEnd, setTabAtEnd] = useState(true);

  const dragStateRef = useRef({
    isDragging: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
    el: null,
  });

  const getActiveTabsEl = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.innerWidth <= MOBILE_BREAKPOINT
    ) {
      return mobileTabsRef.current;
    }
    return desktopTabsRef.current;
  }, []);

  const updateTabBoundary = useCallback(() => {
    const el = getActiveTabsEl();
    if (!el) return;
    const scrolled = Math.abs(el.scrollLeft);
    setTabAtStart(scrolled <= 0);
    setTabAtEnd(scrolled + el.clientWidth >= el.scrollWidth - 1);
  }, [getActiveTabsEl]);

  useLayoutEffect(() => {
    updateTabBoundary();
  }, [updateTabBoundary, itemsLength]);

  useEffect(() => {
    const els = [mobileTabsRef.current, desktopTabsRef.current].filter(
      Boolean,
    );

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined" && els.length) {
      resizeObserver = new ResizeObserver(() => updateTabBoundary());
      els.forEach((el) => {
        resizeObserver.observe(el);
        if (el.firstElementChild) resizeObserver.observe(el.firstElementChild);
      });
    }

    const handleWindowResize = () => updateTabBoundary();
    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleWindowResize);
    }

    let rafId1;
    let rafId2;
    if (typeof window !== "undefined") {
      rafId1 = window.requestAnimationFrame(() => {
        rafId2 = window.requestAnimationFrame(updateTabBoundary);
      });
    }
    const settleTimeoutId = setTimeout(updateTabBoundary, 250);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", handleWindowResize);
        if (rafId1) window.cancelAnimationFrame(rafId1);
        if (rafId2) window.cancelAnimationFrame(rafId2);
      }
      clearTimeout(settleTimeoutId);
    };
  }, [updateTabBoundary, itemsLength]);

  const scrollTabs = useCallback(
    (dir) => {
      const el = getActiveTabsEl();
      if (!el) return;
      const rtl = theme.direction === "rtl";
      el.scrollBy({ left: (rtl ? -dir : dir) * 200, behavior: "smooth" });
      setTimeout(updateTabBoundary, 350);
    },
    [getActiveTabsEl, theme.direction, updateTabBoundary],
  );

  const scrollTabIntoView = useCallback(
    (index) => {
      const container = getActiveTabsEl();
      const tabEl = container?.firstElementChild?.children?.[index];
      tabEl?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    },
    [getActiveTabsEl],
  );

  const handleMouseDown = useCallback((e) => {
    const el = e.currentTarget;
    dragStateRef.current = {
      isDragging: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      el,
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
    const state = dragStateRef.current;
    if (!state.isDragging || !state.el) return;
    const walk = e.clientX - state.startX;
    if (Math.abs(walk) > DRAG_THRESHOLD) {
      state.moved = true;
      e.preventDefault();
    }
    state.el.scrollLeft = state.startScrollLeft - walk;
  }, []);

  const endDrag = useCallback(() => {
    const state = dragStateRef.current;
    state.isDragging = false;
    updateTabBoundary();
  }, [updateTabBoundary]);

  const handleMouseUp = useCallback(() => {
    endDrag();
  }, [endDrag]);

  const handleMouseLeave = useCallback(() => {
    endDrag();
  }, [endDrag]);

  const handleClickCapture = useCallback((e) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.moved = false;
    }
  }, []);

  const getTabsContainerProps = useCallback(
    (ref) => ({
      ref,
      onScroll: updateTabBoundary,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseLeave,
      onClickCapture: handleClickCapture,
    }),
    [
      updateTabBoundary,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      handleMouseLeave,
      handleClickCapture,
    ],
  );

  return {
    mobileTabsRef,
    desktopTabsRef,
    tabAtStart,
    tabAtEnd,
    getActiveTabsEl,
    updateTabBoundary,
    scrollTabs,
    scrollTabIntoView,
    getTabsContainerProps,
  };
};

export default useScrollableTabs;
