// The delivery location (localStorage `zoneid`, `location`, `currentLatLng`)
// drives almost every API call. Instead of reloading the page after it
// changes, callers write the new values and then call `notifyLocationChanged`;
// `_app` listens, drops cached server data and remounts the layout + page so
// everything re-reads the new location and refetches.
export const LOCATION_CHANGED_EVENT = "app:location-changed";

export const notifyLocationChanged = (): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOCATION_CHANGED_EVENT));
};
