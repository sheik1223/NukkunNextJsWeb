import MainApi, { baseUrl } from "../../MainApi";
import { useQuery } from "react-query";
import { moduleList } from "../../ApiRoutes";
import { getApiList } from "../../getApiContent";
import { onErrorResponse } from "../../api-error-response/ErrorResponses";
import { useEffect, useRef, useState } from "react";
import { filterOutRiderShareModules } from "helper-functions/moduleFilter";

const injectServiceModule = (data) => {
  if (!Array.isArray(data)) return data;

  const hasService = data.some((m) => m?.module_type === "service");
  if (hasService) return data;

  const activeZones = data[0]?.zones || [];

  return [...data];
};

// The module list barely changes, yet a dozen components ask for it (many call
// `refetch()`, which ignores react-query's staleTime). So the answer is kept
// for a while in localStorage, where it also survives page reloads. It is keyed
// by what the response depends on - backend, zone and language - so a different
// zone or language, or another client's backend on the same localhost, never
// gets a list that isn't theirs.
const MODULE_CACHE_STORAGE_KEY = "module-list-cache";
const MODULE_CACHE_TTL_MS = 10 * 60 * 1000;

const moduleCacheKey = () => {
  if (typeof window === "undefined") return null;
  let language = "";
  try {
    language = JSON.parse(localStorage.getItem("language-setting")) || "";
  } catch {
    language = "";
  }
  return [
    baseUrl,
    normalizeZoneIdForKey(localStorage.getItem("zoneid")),
    language,
  ].join("|");
};

const readModuleCache = (key) => {
  if (!key) return null;
  try {
    const cached = JSON.parse(localStorage.getItem(MODULE_CACHE_STORAGE_KEY));
    const fresh = Date.now() - cached?.savedAt < MODULE_CACHE_TTL_MS;
    return cached?.key === key && fresh && Array.isArray(cached.data)
      ? cached.data
      : null;
  } catch {
    return null;
  }
};

const writeModuleCache = (key, data) => {
  if (!key || !Array.isArray(data) || data.length === 0) return;
  try {
    localStorage.setItem(
      MODULE_CACHE_STORAGE_KEY,
      JSON.stringify({ key, savedAt: Date.now(), data }),
    );
  } catch {
    // Storage full or blocked: just go uncached.
  }
};

const getModule = async () => {
  const cacheKey = moduleCacheKey();
  const cached = readModuleCache(cacheKey);
  if (cached) return cached;

  const { data } = await MainApi.get(moduleList);
  // return filterOutRiderShareModules(data);
  // return data;
  const modules = injectServiceModule(getApiList(data));
  writeModuleCache(cacheKey, modules);
  return modules;
};

const normalizeZoneIdForKey = (zoneId) => {
  if (
    !zoneId ||
    zoneId === "undefined" ||
    zoneId === "null" ||
    /nan/i.test(zoneId)
  )
    return null;

  try {
    const parsed = JSON.parse(zoneId);
    if (Array.isArray(parsed)) {
      const ids = parsed
        .map((item) => Number(item))
        .filter((item) => Number.isFinite(item));
      return ids.length > 0 ? JSON.stringify(ids) : null;
    }
    const asNumber = Number(parsed);
    return Number.isFinite(asNumber) ? JSON.stringify([asNumber]) : null;
  } catch {
    const trimmed = String(zoneId).trim();
    const asNumber = Number(trimmed);
    if (Number.isFinite(asNumber)) return JSON.stringify([asNumber]);

    const parts = trimmed
      .split(",")
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isFinite(item));
    return parts.length > 0 ? JSON.stringify(parts) : null;
  }
};

const getZoneIdsKeyFromStorage = () => {
  if (typeof window === "undefined") return null;
  return normalizeZoneIdForKey(localStorage.getItem("zoneid"));
};

export default function useGetModule() {
  const [zoneIdsKey, setZoneIdsKey] = useState(() =>
    getZoneIdsKeyFromStorage(),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateZoneIds = () => {
      setZoneIdsKey(getZoneIdsKeyFromStorage());
    };

    updateZoneIds();
    window.addEventListener("storage", updateZoneIds);
    window.addEventListener("focus", updateZoneIds);
    const intervalId = window.setInterval(updateZoneIds, 1000);

    return () => {
      window.removeEventListener("storage", updateZoneIds);
      window.removeEventListener("focus", updateZoneIds);
      window.clearInterval(intervalId);
    };
  }, []);

  const query = useQuery(["module-list", zoneIdsKey], getModule, {
    enabled: false,
    onError: onErrorResponse,
  });
  const { refetch } = query;

  // Refresh when the user's zone actually CHANGES — not on mount. Every caller
  // already decides for itself whether it needs the module list (MainLayout,
  // for instance, only wants it on /home), and firing here on mount overrode
  // those gates: `enabled: false` was meaningless because refetch() ignores it,
  // so the module list was requested on every page that renders the layout.
  const previousZoneIdsKey = useRef(zoneIdsKey);
  useEffect(() => {
    const changed = previousZoneIdsKey.current !== zoneIdsKey;
    previousZoneIdsKey.current = zoneIdsKey;
    if (!changed || !zoneIdsKey) return;
    refetch();
  }, [zoneIdsKey, refetch]);

  return query;
}
