import CssBaseline from "@mui/material/CssBaseline";

import SEO from "../../../../src/components/seo";
import MainLayout from "../../../../src/components/layout/MainLayout";

import { useDispatch, useSelector } from "react-redux";

import { useGetConfigData } from "../../../../src/api-manage/hooks/useGetConfigData";
import { setConfigData } from "../../../../src/redux/slices/configData";
import { getApiContent } from "api-manage/getApiContent";
import { useEffect } from "react";
import VehicleDetailsPage from "../../../../src/components/home/module-wise-components/rental/components/vehicle-details/VehicleDetailsPage";
import SimpleMobileHeader from "components/common/SimpleMobileHeader";
import { NoSsr } from "@mui/material";
import { useRouter } from "next/router";
import {
  rememberedSearchPage,
  rentalSearchHref,
} from "../../../../src/components/home/module-wise-components/rental/components/utils/rentalSearchUrl";
import fetchWithTimeoutRetry from "utils/fetchWithTimeoutRetry";
import { loadServerConfig } from "utils/serverConfigLoader";
import { appendServerTiming } from "utils/serverTiming";
import { getOrCreateServerSessionUuid } from "helper-functions/sessionUuid";

// First ~160 characters of a description, without HTML, for meta tags.
const plainSnippet = (text) => {
  const plain = String(text || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 160 ? `${plain.slice(0, 157)}…` : plain;
};

const index = ({ vehicleDetailsData, configData }) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const dispatch = useDispatch();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { landingPageData, configData: storeConfigData } = useSelector(
    (state) => state.configData
  );
  const effectiveConfigData = configData || storeConfigData;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const router = useRouter();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );
  // Opened from the results: back to them, with their filters. Not
  // history.back(): a shared link's previous page may be another site.
  const handleBackToSearch = () => {
    router.push(
      rememberedSearchPage() ||
        rentalSearchHref(
          typeof router.query.module === "string"
            ? router.query.module
            : "rental",
          rentalSearch
        )
    );
  };
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    if (configData) {
      dispatch(setConfigData(configData));
    }
  }, [configData]);
  return (
    <>
      <CssBaseline />
      {/* Empty SEO falls back to the vehicle itself, never the site defaults
          (QA HS-RW-105 / 109). */}
      <SEO
        title={
          vehicleDetailsData?.meta_title ||
          vehicleDetailsData?.name ||
          effectiveConfigData?.business_name
        }
        image={
          vehicleDetailsData?.meta_image_full_url ||
          (/^https?:\/\//.test(vehicleDetailsData?.meta_image || "")
            ? vehicleDetailsData.meta_image
            : "") ||
          vehicleDetailsData?.thumbnail_full_url ||
          effectiveConfigData?.fav_icon_full_url
        }
        businessName={effectiveConfigData?.business_name}
        configData={effectiveConfigData}
        description={
          vehicleDetailsData?.meta_description ||
          plainSnippet(vehicleDetailsData?.description)
        }
        robotsMeta={vehicleDetailsData?.meta_data}
      />
      <MainLayout
        configData={effectiveConfigData}
        landingPageData={landingPageData}
      >
        <SimpleMobileHeader
          title="Vehicle Details"
          onBack={
            router.query.from === "from_search" ? handleBackToSearch : undefined
          }
        />
        <NoSsr>
          <VehicleDetailsPage vehicleDetailsData={vehicleDetailsData} />
        </NoSsr>
      </MainLayout>
    </>
  );
};

export default index;

export const getServerSideProps = async (context) => {
  const { id, module, module_id: legacyModuleId } = context.query;
  const { req, res } = context;
  const language = req.cookies.languageSetting || "en";
  const uuid = getOrCreateServerSessionUuid(req, res);
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  const origin = process.env.NEXT_CLIENT_HOST_URL;
  const moduleId = module || legacyModuleId || "rental";
  const startedAt = performance.now();

  let vehicleDetailsData = null;
  const headers = {
    "X-software-id": 33571750,
    "X-server": "server",
    origin,
    "X-localization": language,
    uuid,
    moduleId: String(moduleId),
    module_id: String(moduleId),
  };

  const [configResult, vehicleResult] = await Promise.allSettled([
    loadServerConfig({
      language,
      origin,
      moduleId: req.cookies?.selectedModuleId || moduleId,
      zoneIds: req.cookies?.zoneid,
      uuid,
    }),
    id
      ? fetchWithTimeoutRetry(
          `${baseUrl}/api/v1/rental/vehicle/get-vehicle-details/${id}`,
          { method: "GET", headers, timeoutMs: 3500, retries: 0 },
        )
      : Promise.resolve(null),
  ]);

  if (configResult.status === "rejected" || !configResult.value.config) {
    return { redirect: { destination: "/500", permanent: false } };
  }
  const config = configResult.value.config;
  appendServerTiming(res, "config", configResult.value.durationMs);

  if (vehicleResult.status === "fulfilled" && vehicleResult.value) {
    if (vehicleResult.value.status === 404) return { notFound: true };
    if (vehicleResult.value.ok) {
      vehicleDetailsData = getApiContent(await vehicleResult.value.json());
    }
  }

  appendServerTiming(res, "ssr-data", performance.now() - startedAt);

  return {
    props: {
      vehicleDetailsData,
      configData: config,
    },
  };
};
