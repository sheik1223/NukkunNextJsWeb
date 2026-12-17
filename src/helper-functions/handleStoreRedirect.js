import { getCurrentModuleType } from "./getCurrentModuleType";

export const getSafeIdentifier = (item) => {
    if (typeof item?.slug === "string" && item.slug) return item.slug;
    const id = item?.id;
    return typeof id === "string" || typeof id === "number" ? id : null;
};

export const getStoreRedirectURL = (item, moduleId, query) => {
    const identifier = getSafeIdentifier(item);
    if (!identifier) return null;
    const currentModuleType = getCurrentModuleType();
    const basePath =
        currentModuleType === "rental"
            ? `/rental/provider/${identifier}`
            : currentModuleType === "service"
            ? `/service/provider/${identifier}`
            : `/store/${identifier}`;
    return basePath;
};

export const handleStoreRedirect = (item, router, moduleId) => {
    const pathname = getStoreRedirectURL(item, moduleId, router?.query);
    if (!pathname) return;
    const currentModuleType = getCurrentModuleType();
    const hasModuleInQuery = Boolean(router?.query?.module);
    const nextQuery = hasModuleInQuery
        ? router.query
        : { ...(router?.query || {}), module: currentModuleType };

    router.push({
        pathname,
        query: nextQuery,
    });
};
