const STORAGE_KEY = "interest_completed_module_ids";

export const getCompletedInterestModuleIds = () => {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const addCompletedInterestModuleId = (moduleId) => {
  if (typeof window === "undefined" || moduleId == null) return;
  try {
    const existing = getCompletedInterestModuleIds();
    if (!existing.includes(moduleId)) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([...existing, moduleId]),
      );
    }
  } catch {}
};

export const setCompletedInterestModuleIds = (moduleIds) => {
  if (typeof window === "undefined") return;
  try {
    const list = Array.isArray(moduleIds) ? moduleIds : [];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
};

export const clearCompletedInterestModuleIds = () => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {}
};
