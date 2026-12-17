// Shared dedup key across Firebase and Reverb — the server sends the same
// notification_id on both transports (routes to exactly one per send), but
// this guards the rare case both still arrive (e.g. a socket drop mid-send).
const KEY = "notif_seen_v1";
const TTL = 24 * 60 * 60 * 1000; // 24h - an FCM copy can land after a restart
const MAX = 500;

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

const save = (map) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    // private mode / storage full - dedup just won't persist across reloads
  }
};

// true the first time this id is seen, false for every repeat.
export const isFirstSight = (id) => {
  if (!id) return true; // no key -> never suppress

  const now = Date.now();
  const map = load();

  for (const [k, ts] of Object.entries(map)) {
    if (now - ts > TTL) delete map[k];
  }

  if (map[id]) {
    save(map);
    return false;
  }

  map[id] = now;

  const keys = Object.keys(map);
  if (keys.length > MAX) {
    keys
      .sort((a, b) => map[a] - map[b])
      .slice(0, keys.length - MAX)
      .forEach((k) => delete map[k]);
  }

  save(map);
  return true;
};
