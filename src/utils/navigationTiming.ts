import { MOBILE_NAV_QUERY } from "./navBreakpoint";

type NavigationStatus = "complete" | "error";

type ActiveNavigation = {
  startedAt: number;
  from: string;
  to: string;
  viewport: "mobile" | "desktop";
};

let activeNavigation: ActiveNavigation | null = null;

const routePath = (value: string) => value.split("?")[0].split("#")[0];

export const startNavigationTiming = (url: string) => {
  if (typeof window === "undefined" || !window.performance) return;

  activeNavigation = {
    startedAt: window.performance.now(),
    from: window.location.pathname,
    to: routePath(url),
    viewport: window.matchMedia(MOBILE_NAV_QUERY).matches
      ? "mobile"
      : "desktop",
  };
};

export const finishNavigationTiming = (
  url: string,
  status: NavigationStatus,
  routePattern?: string,
) => {
  if (typeof window === "undefined" || !window.performance || !activeNavigation)
    return;

  const finishedAt = window.performance.now();
  const detail = {
    from: activeNavigation.from,
    to: routePattern || routePath(url) || activeNavigation.to,
    viewport: activeNavigation.viewport,
    status,
    durationMs: finishedAt - activeNavigation.startedAt,
  };

  try {
    window.performance.measure("nukkun-navigation", {
      start: activeNavigation.startedAt,
      end: finishedAt,
      detail,
    });
  } catch {}
  try {
    window.dispatchEvent(
      new CustomEvent("nukkun:navigation-timing", { detail }),
    );
  } catch {}
  activeNavigation = null;
};
