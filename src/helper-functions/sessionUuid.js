import Cookies from "js-cookie";
import { v4 as uuidv4 } from "uuid";

export const SESSION_UUID_COOKIE = "session_uuid";

export const generateUuid = () => uuidv4();

export const getSessionUuid = () => {
  if (typeof window === "undefined") return undefined;
  let uuid = Cookies.get(SESSION_UUID_COOKIE);
  if (!uuid) {
    uuid = generateUuid();
    Cookies.set(SESSION_UUID_COOKIE, uuid, { expires: 365 });
  }
  return uuid;
};

export const regenerateSessionUuid = () => {
  if (typeof window === "undefined") return undefined;
  const uuid = generateUuid();
  Cookies.set(SESSION_UUID_COOKIE, uuid, { expires: 365 });
  return uuid;
};

export const getOrCreateServerSessionUuid = (req, res) => {
  let uuid = req?.cookies?.[SESSION_UUID_COOKIE];
  if (!uuid) {
    const pendingHeader = res?.getHeader?.("Set-Cookie");
    const pendingCookies = Array.isArray(pendingHeader)
      ? pendingHeader
      : pendingHeader
        ? [pendingHeader]
        : [];
    const pendingSessionCookie = pendingCookies
      .map(String)
      .find((cookie) => cookie.startsWith(`${SESSION_UUID_COOKIE}=`));
    uuid = pendingSessionCookie
      ?.split(";")[0]
      ?.slice(`${SESSION_UUID_COOKIE}=`.length);
  }
  if (!uuid) {
    uuid = generateUuid();
    res?.setHeader?.(
      "Set-Cookie",
      `${SESSION_UUID_COOKIE}=${uuid}; Path=/; Max-Age=${60 * 60 * 24 * 365}`,
    );
  }
  return uuid;
};
