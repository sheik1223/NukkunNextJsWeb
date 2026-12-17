/**
 * Manages zoneid persistence across localStorage (client reads) and a cookie
 * (so Next.js getServerSideProps can read it too, mirroring moduleParamManager.js's
 * selectedModuleId pattern).
 */

/**
 * Save the zoneid to both localStorage and a cookie.
 * @param {string|number} zoneId - The zone id value exactly as the caller already stores it
 *   (some callers store a single id, others a JSON-stringified array — this mirrors
 *   whatever string is passed, it does not normalize the shape).
 */
export const setZoneId = (zoneId) => {
  if (typeof window === "undefined" || zoneId === undefined || zoneId === null) {
    return;
  }
  const value = String(zoneId);
  localStorage.setItem("zoneid", value);
  document.cookie = `zoneid=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
};

/**
 * Get the saved zoneid from localStorage.
 * @returns {string|null}
 */
export const getSavedZoneId = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("zoneid");
  }
  return null;
};
