export const getCategoryUrlParam = (slug, id) => {
  if (typeof slug === "string" && slug) return slug;
  return typeof id === "string" || typeof id === "number" ? id : null;
};
