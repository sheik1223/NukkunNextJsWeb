import { baseUrl } from "../api-manage/MainApi";

let pusherClient = null;
let pusherClientKey = null;
let pendingClientPromise = null;

// Connection settings are per-installation (admin can change them from
// Business Settings -> WebSocket without a redeploy), so they come from the
// /api/v1/config response (configData.websocket_*), never hardcoded/env vars.
export const getPusherClient = async (configData) => {
  if (typeof window === "undefined") return null;
  if (
    configData?.websocket_status !== 1 ||
    !configData?.websocket_url ||
    !configData?.websocket_key
  ) {
    return null;
  }

  const host = configData.websocket_url
    .replace(/^wss?:\/\//, "")
    .replace(/\/$/, "");
  const port = configData.websocket_port;
  const forceTLS = configData.websocket_scheme === "https";
  const clientKey = `${configData.websocket_key}|${host}|${port}|${forceTLS}`;

  if (pusherClient && pusherClientKey === clientKey) return pusherClient;
  if (pendingClientPromise && pusherClientKey === clientKey) {
    return pendingClientPromise;
  }

  if (pusherClient) {
    pusherClient.disconnect();
    pusherClient = null;
  }

  pusherClientKey = clientKey;
  pendingClientPromise = (async () => {
    const { default: Pusher } = await import("pusher-js");

    const client = new Pusher(configData.websocket_key, {
      cluster: "mt1", // ignored by Reverb, but pusher-js expects a value
      wsHost: host,
      wsPort: port,
      wssPort: port,
      forceTLS,
      enabledTransports: forceTLS ? ["ws", "wss"] : ["ws"],
      channelAuthorization: {
        endpoint: `${baseUrl}/broadcasting/auth`,
        transport: "ajax",
        headersProvider: () => ({
          authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        }),
      },
    });

    pusherClient = client;
    pendingClientPromise = null;
    return client;
  })();

  return pendingClientPromise;
};
