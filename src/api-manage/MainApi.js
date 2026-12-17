import axios from "axios";
import { getSessionUuid } from "helper-functions/sessionUuid";
import {
  getCachedCheckoutKey,
  ensureCheckoutKey,
} from "helper-functions/checkoutKey";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { ModuleTypes } from "helper-functions/moduleTypes";
import { handleTokenExpire } from "api-manage/api-error-response/ErrorResponses";
import { signIn_api, signUp_api } from "api-manage/ApiRoutes";

// Login/signup return the same 401 + auth-001 shape on wrong credentials as
// an expired session does. Those requests never carry a real session to
// expire, so don't let a failed login attempt wipe an existing token or
// yank the user out of the auth modal.
const AUTH_ENDPOINTS = [signIn_api, signUp_api];
const isAuthEndpoint = (url) =>
  typeof url === "string" && AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
// NEXT_PUBLIC_BASE_URL may or may not carry a trailing slash. Axios normalises
// that when joining baseURL + path, but every server-side `${baseUrl}${path}`
// template does not — it yields `host//api/v1/...`, which the API answers with
// a 404. Strip it once here so both styles are safe.
export const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(
  /\/+$/,
  "",
);
const MainApi = axios.create({
  baseURL: baseUrl,
});
MainApi.interceptors.request.use(function (config) {
  let zoneid = undefined;
  let token = undefined;
  let language = undefined;
  let currentLocation = undefined;
  let software_id = 33571750;
  let hostname = process.env.NEXT_CLIENT_HOST_URL;
  let moduleid = undefined;

  if (typeof window !== "undefined") {
    zoneid = localStorage.getItem("zoneid");
    token = localStorage.getItem("token");
    language = JSON.parse(localStorage.getItem("language-setting"));
    currentLocation = JSON.parse(localStorage.getItem("currentLatLng"));
    try {
      moduleid = JSON.parse(localStorage.getItem("module"))?.id;
    } catch {
      moduleid = undefined;
    }
  }
  config.headers.latitude = currentLocation?.lat || 0;
  config.headers.longitude = currentLocation?.lng || 0;
  const zoneidIsValid =
    zoneid &&
    zoneid !== "undefined" &&
    zoneid !== "null" &&
    !/nan/i.test(zoneid) &&
    (() => {
      try {
        const parsed = JSON.parse(zoneid);
        return (
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every((id) => !Number.isNaN(Number(id)))
        );
      } catch {
        return false;
      }
    })();
  if (zoneidIsValid) {
    config.headers.zoneid = zoneid;
  }
  if (moduleid && !config.headers.moduleId) config.headers.moduleId = moduleid;
  if (token) config.headers.authorization = `Bearer ${token}`;
  if (language) config.headers["X-localization"] = language;
  if (hostname) config.headers["origin"] = hostname;
  config.headers["X-software-id"] = software_id;
  config.headers["Accept"] = "application/json";
  config.headers["ngrok-skip-browser-warning"] = true;
  config.headers["uuid"] = getSessionUuid();
  if (
    typeof window !== "undefined" &&
    getCurrentModuleType() === ModuleTypes.RENTAL
  ) {
    const checkoutKey = getCachedCheckoutKey();
    if (checkoutKey) {
      config.headers["checkoutKey"] = checkoutKey;
    } else {
      ensureCheckoutKey();
    }
  }
  return config;
});
MainApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.response?.data?.errors?.[0]?.message;
    // if (typeof window !== "undefined" && status === 422 ) { // probably this logic was used for demo service after one hour the data is reset
    //   window.location.href = "/";
    // }
    const zoneGone = error?.response?.data?.errors?.some(
      (e) => e?.code === "zone_module_not_found",
    );
    if (typeof window !== "undefined" && status === 422 && zoneGone) {
      localStorage.removeItem("zoneid");
      console.log("wrong zone id");
      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    if (
      typeof window !== "undefined" &&
      status === 401 &&
      !isAuthEndpoint(error?.config?.url)
    ) {
      handleTokenExpire(null, status);
    }

    return Promise.reject(error);
  },
);

export default MainApi;
