export const shouldShowBottomNav = (router) => {
  if (router.pathname === "/home") return true;
  if (router.pathname === "/home/[...slug]") {
    const slug = router.query?.slug;
    const sectionSlug = Array.isArray(slug) ? slug[0] : slug;
    return sectionSlug === "offers";
  }
  if (router.pathname === "/home/wishlist") return true;
  if (router.pathname === "/profile") {
    const page = router.query?.page;
    return !page || page === "my-orders";
  }
  return false;
};
