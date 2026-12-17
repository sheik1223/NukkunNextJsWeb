import { fetchPageMetadata } from "utils/fetchPageMetaData";
import { appendServerTiming } from "utils/serverTiming";
import { loadServerConfig } from "utils/serverConfigLoader";
import { getOrCreateServerSessionUuid } from "helper-functions/sessionUuid";

// Maintenance mode is only enforced when the admin has explicitly opted
// the react website into the maintenance window. The legacy check
// (`configData.maintenance_mode` alone) would also lock out the site
// during mobile-only or admin-only maintenance windows.
export const checkMaintenanceMode = (configData) => {
  const isMaintenanceMode =
    configData?.maintenance_mode_data?.maintenance_system_setup?.includes(
      "react_website"
    );
  return !!(isMaintenanceMode && configData?.maintenance_mode);
};

export const getCommonServerSideProps = async (
  context,
  pageName,
  pageId = null
) => {
  const { req, res } = context;
  const language = req.cookies.languageSetting;
  const uuid = getOrCreateServerSessionUuid(req, res);
  const startedAt = performance.now();
  const metadataStartedAt = performance.now();
  const metadataPromise = fetchPageMetadata(pageName, pageId, language, uuid).then(
    (value) => ({ value, durationMs: performance.now() - metadataStartedAt }),
  );

  const [configSettled, metaDataSettled] = await Promise.allSettled([
    loadServerConfig({
      language,
      origin: process.env.NEXT_CLIENT_HOST_URL,
      moduleId: req.cookies?.selectedModuleId,
      zoneIds: req.cookies?.zoneid,
      uuid,
    }),
    metadataPromise,
  ]);
  const metaData =
    metaDataSettled.status === "fulfilled" ? metaDataSettled.value.value : null;

  if (configSettled.status === "rejected") {
    return {
      redirect: { destination: "/500", permanent: false },
    };
  }
  const { config, durationMs: configDuration } = configSettled.value;
  appendServerTiming(res, "config", configDuration);
  if (metaDataSettled.status === "fulfilled") {
    appendServerTiming(res, "metadata", metaDataSettled.value.durationMs);
  }
  appendServerTiming(res, "ssr-data", performance.now() - startedAt);
  if (!config) {
    return {
      redirect: { destination: "/500", permanent: false },
    };
  }

  if (
    checkMaintenanceMode(config) &&
    context.resolvedUrl &&
    !context.resolvedUrl.startsWith("/maintainance")
  ) {
    return {
      redirect: {
        destination: "/maintainance",
        permanent: false,
      },
    };
  }

  // Set cache control headers for 1 minute (60 seconds)
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate"
  );

  return {
    props: {
      configData: config,
      metaData: metaData,
    },
  };
};
