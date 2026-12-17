import { getApiContent } from "api-manage/getApiContent";
import fetchWithTimeoutRetry from "./fetchWithTimeoutRetry";

type ConfigCacheEntry = {
  data: unknown;
  freshUntil: number;
  staleUntil: number;
};

export type ServerConfigResult = {
  config: any | null;
  durationMs: number;
  source: "cache" | "network" | "stale" | "error";
};

type LoadServerConfigOptions = {
  language?: string;
  origin?: string;
  moduleId?: string | number;
  zoneIds?: string;
  uuid?: string;
};

const CONFIG_TTL_MS = 30 * 1000;
const CONFIG_STALE_TTL_MS = 60 * 60 * 1000;
const configCache = new Map<string, ConfigCacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const getCacheKey = (
  baseUrl: string,
  language: string,
  moduleId?: string | number,
  zoneIds?: string,
) => `${baseUrl}|${language}|${moduleId ?? ""}|${zoneIds ?? ""}`;

const fetchConfig = async (
  baseUrl: string,
  language: string,
  origin?: string,
  moduleId?: string | number,
  zoneIds?: string,
  uuid?: string,
) => {
  const response = await fetchWithTimeoutRetry(`${baseUrl}/api/v1/config`, {
    method: "GET",
    timeoutMs: 3500,
    retries: 1,
    headers: {
      "X-software-id": "33571750",
      "X-server": "server",
      "X-localization": language,
      ...(origin ? { origin } : {}),
      ...(moduleId ? { moduleId: String(moduleId) } : {}),
      ...(zoneIds ? { zoneId: zoneIds } : {}),
      ...(uuid ? { uuid } : {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Config request failed with status ${response.status}`);
  }

  const config = getApiContent(await response.json());
  if (!config || typeof config !== "object") {
    throw new Error("Config response was empty or invalid");
  }

  return config;
};

export const loadServerConfig = async ({
  language = "en",
  origin,
  moduleId,
  zoneIds,
  uuid,
}: LoadServerConfigOptions = {}): Promise<ServerConfigResult> => {
  const startedAt = performance.now();
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");

  if (!baseUrl) {
    return {
      config: null,
      durationMs: performance.now() - startedAt,
      source: "error",
    };
  }

  const cacheKey = getCacheKey(baseUrl, language, moduleId, zoneIds);
  const cached = configCache.get(cacheKey);
  const now = Date.now();

  if (cached && cached.freshUntil > now) {
    return {
      config: cached.data,
      durationMs: performance.now() - startedAt,
      source: "cache",
    };
  }

  let request = inFlightRequests.get(cacheKey);
  if (!request) {
    request = fetchConfig(baseUrl, language, origin, moduleId, zoneIds, uuid);
    inFlightRequests.set(cacheKey, request);
  }

  try {
    const config = await request;
    const savedAt = Date.now();
    configCache.set(cacheKey, {
      data: config,
      freshUntil: savedAt + CONFIG_TTL_MS,
      staleUntil: savedAt + CONFIG_STALE_TTL_MS,
    });
    return {
      config,
      durationMs: performance.now() - startedAt,
      source: "network",
    };
  } catch {
    if (cached && cached.staleUntil > now) {
      return {
        config: cached.data,
        durationMs: performance.now() - startedAt,
        source: "stale",
      };
    }
    return {
      config: null,
      durationMs: performance.now() - startedAt,
      source: "error",
    };
  } finally {
    if (inFlightRequests.get(cacheKey) === request) {
      inFlightRequests.delete(cacheKey);
    }
  }
};
